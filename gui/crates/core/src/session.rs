//! The application state machine. [`Session::handle`] is pure; [`run`] performs effects.

use crate::{Audio, AudioStore, ChannelLink, Denoiser, Error, Param, Progress, Settings, Track};
use std::path::{Path, PathBuf};

pub type JobId = u64;

#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum View {
    #[default]
    Original,
    Denoised,
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Task {
    Loading,
    Denoising,
    Saving,
}

/// The job in flight. There is at most one.
#[derive(Clone, Debug, PartialEq)]
pub struct Busy {
    id: JobId,
    pub task: Task,
    pub progress: f32,
}

#[derive(Clone, Debug)]
pub enum Event {
    Load(PathBuf),
    Save(PathBuf),
    Denoise,
    /// Stops a running denoise. Loading and saving run to completion.
    Cancel,
    Clear,
    /// Sets a parameter from a fraction of its range.
    SetParam(Param, f32),
    SetPitchFilter(bool),
    SetPhaseCompensation(bool),
    SetLink(ChannelLink),
    ResetSettings,
    Show(View),
    Job(JobId, JobEvent),
}

#[derive(Clone, Debug)]
pub enum JobEvent {
    Progress(f32),
    Loaded(Track),
    Denoised(Track),
    Saved,
    Failed(Error),
}

/// Work the shell must run off the UI thread, reporting back through [`Event::Job`].
#[derive(Clone, Debug)]
pub enum Effect {
    Load(JobId, PathBuf),
    Denoise(JobId, Audio, Settings),
    Save(JobId, PathBuf, Audio),
    Cancel(JobId),
}

#[derive(Default)]
pub struct Session {
    settings: Settings,
    name: String,
    source: Option<Track>,
    /// The result and the settings that produced it.
    result: Option<(Track, Settings)>,
    pending: Option<Pending>,
    view: View,
    busy: Option<Busy>,
    notice: Option<String>,
    last_id: JobId,
}

/// What to remember once the running job succeeds.
enum Pending {
    Name(String),
    Settings(Settings),
}

fn file_name(path: &Path) -> String {
    path.file_name()
        .unwrap_or_default()
        .to_string_lossy()
        .into_owned()
}

impl Session {
    pub fn settings(&self) -> &Settings {
        &self.settings
    }

    /// File name of the loaded source, empty when there is none.
    pub fn name(&self) -> &str {
        &self.name
    }

    pub fn source(&self) -> Option<&Track> {
        self.source.as_ref()
    }

    pub fn result(&self) -> Option<&Track> {
        self.result.as_ref().map(|(track, _)| track)
    }

    pub fn view(&self) -> View {
        self.view
    }

    pub fn busy(&self) -> Option<&Busy> {
        self.busy.as_ref()
    }

    /// The outcome of the last operation, for display.
    pub fn notice(&self) -> Option<&str> {
        self.notice.as_deref()
    }

    /// Whether the settings changed since the result was produced.
    pub fn is_stale(&self) -> bool {
        matches!(&self.result, Some((_, used)) if *used != self.settings)
    }

    pub fn can_denoise(&self) -> bool {
        self.busy.is_none() && self.source.is_some()
    }

    pub fn can_save(&self) -> bool {
        self.busy.is_none() && self.result.is_some()
    }

    fn start(&mut self, task: Task) -> JobId {
        self.last_id += 1;
        self.notice = None;
        self.busy = Some(Busy {
            id: self.last_id,
            task,
            progress: 0.0,
        });
        self.last_id
    }

    /// Applies an event and returns the work it requires, if any.
    pub fn handle(&mut self, event: Event) -> Option<Effect> {
        match event {
            Event::Load(path) if self.busy.is_none() => {
                self.pending = Some(Pending::Name(file_name(&path)));
                return Some(Effect::Load(self.start(Task::Loading), path));
            }
            Event::Denoise if self.can_denoise() => {
                let audio = self.source.as_ref()?.audio.clone();
                self.pending = Some(Pending::Settings(self.settings.clone()));
                let id = self.start(Task::Denoising);
                return Some(Effect::Denoise(id, audio, self.settings.clone()));
            }
            Event::Save(path) if self.can_save() => {
                let audio = self.result()?.audio.clone();
                return Some(Effect::Save(self.start(Task::Saving), path, audio));
            }
            Event::Cancel => {
                if let Some(busy) = self.busy.take_if(|b| b.task == Task::Denoising) {
                    self.notice = Some("Cancelled".into());
                    return Some(Effect::Cancel(busy.id));
                }
            }
            Event::Clear if self.busy.is_none() => {
                *self = Self {
                    settings: std::mem::take(&mut self.settings),
                    last_id: self.last_id,
                    ..Self::default()
                };
            }
            // Guards above failed: the action is not available right now.
            Event::Load(_) | Event::Denoise | Event::Save(_) | Event::Clear => {}
            Event::SetParam(param, fraction) => self.settings.set_fraction(param, fraction),
            Event::SetPitchFilter(on) => self.settings.pitch_filter = on,
            Event::SetPhaseCompensation(on) => self.settings.phase_compensation = on,
            Event::SetLink(link) => self.settings.link = link,
            Event::ResetSettings => self.settings = Settings::default(),
            Event::Show(View::Denoised) if self.result.is_none() => {}
            Event::Show(view) => self.view = view,
            Event::Job(id, event) => self.job(id, event),
        }
        None
    }

    fn job(&mut self, id: JobId, event: JobEvent) {
        // Late messages from a cancelled job must not change anything.
        let Some(busy) = self.busy.as_mut().filter(|b| b.id == id) else {
            return;
        };
        if let JobEvent::Progress(p) = event {
            busy.progress = p.clamp(0.0, 1.0);
            return;
        }
        self.busy = None;
        match (event, self.pending.take()) {
            (JobEvent::Loaded(track), Some(Pending::Name(name))) => {
                self.name = name;
                self.source = Some(track);
                self.result = None;
                self.view = View::Original;
            }
            (JobEvent::Denoised(track), Some(Pending::Settings(used))) => {
                self.result = Some((track, used));
                self.view = View::Denoised;
            }
            (JobEvent::Saved, _) => self.notice = Some("Saved".into()),
            (JobEvent::Failed(error), _) => self.notice = Some(error.to_string()),
            _ => {}
        }
    }
}

/// Performs an effect synchronously, reporting through `emit`.
///
/// `emit` returning [`std::ops::ControlFlow::Break`] on a progress event cancels a denoise.
pub fn run(
    effect: Effect,
    denoiser: &dyn Denoiser,
    store: &dyn AudioStore,
    progress: Progress<'_>,
) -> Option<JobEvent> {
    let outcome = match effect {
        Effect::Load(_, path) => store.load(&path).map(|a| JobEvent::Loaded(Track::new(a))),
        Effect::Save(_, path, audio) => store.save(&path, &audio).map(|()| JobEvent::Saved),
        Effect::Denoise(_, audio, settings) => denoiser
            .denoise(
                &audio.with_gain_db(settings.get(Param::InputGain)),
                &settings,
                progress,
            )
            .map(|a| {
                let a = a.with_gain_db(settings.get(Param::OutputGain));
                JobEvent::Denoised(Track::new(a))
            }),
        Effect::Cancel(_) => return None,
    };
    Some(outcome.unwrap_or_else(JobEvent::Failed))
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::ops::ControlFlow;

    /// Halves the signal, proving the core works with any engine.
    struct Half;
    impl Denoiser for Half {
        fn name(&self) -> &str {
            "half"
        }
        fn denoise(&self, a: &Audio, _: &Settings, p: Progress<'_>) -> Result<Audio, Error> {
            if p(0.5).is_break() {
                return Err(Error::Cancelled);
            }
            let half = |c: &Vec<f32>| c.iter().map(|s| s * 0.5).collect();
            Audio::new(a.rate(), a.channels().iter().map(half).collect())
        }
    }

    struct Memory;
    impl AudioStore for Memory {
        fn load(&self, path: &Path) -> Result<Audio, Error> {
            if path.ends_with("missing.wav") {
                return Err(Error::Io("no such file".into()));
            }
            Audio::new(48_000, vec![vec![0.8; 960]])
        }
        fn save(&self, _: &Path, _: &Audio) -> Result<(), Error> {
            Ok(())
        }
    }

    fn drive(session: &mut Session, event: Event) {
        let Some(effect) = session.handle(event) else {
            return;
        };
        let id = session.busy().unwrap().id;
        let done = run(effect, &Half, &Memory, &mut |_| ControlFlow::Continue(()));
        session.handle(Event::Job(id, done.unwrap()));
    }

    #[test]
    fn load_denoise_save_flow() {
        let mut s = Session::default();
        assert!(s.handle(Event::Denoise).is_none());
        drive(&mut s, Event::Load("dir/voice.wav".into()));
        assert_eq!(s.name(), "voice.wav");
        assert!(!s.can_save());

        drive(&mut s, Event::Denoise);
        assert_eq!(s.view(), View::Denoised);
        assert!((s.result().unwrap().audio.channels()[0][0] - 0.4).abs() < 1e-6);
        assert!(!s.is_stale());

        s.handle(Event::SetParam(Param::VadThreshold, 0.5));
        assert!(s.is_stale());
        drive(&mut s, Event::Save("out.wav".into()));
        assert_eq!(s.notice(), Some("Saved"));
    }

    #[test]
    fn gains_are_applied_around_the_engine() {
        let mut s = Session::default();
        drive(&mut s, Event::Load("a.wav".into()));
        s.settings.set(Param::InputGain, -6.0);
        s.settings.set(Param::OutputGain, 6.0);
        drive(&mut s, Event::Denoise);
        assert!((s.result().unwrap().audio.channels()[0][0] - 0.4).abs() < 1e-4);
    }

    #[test]
    fn results_from_a_cancelled_job_are_ignored() {
        let mut s = Session::default();
        drive(&mut s, Event::Load("a.wav".into()));
        s.handle(Event::Denoise);
        let old = s.busy().unwrap().id;
        assert!(matches!(s.handle(Event::Cancel), Some(Effect::Cancel(id)) if id == old));

        s.handle(Event::Denoise);
        let track = s.source().unwrap().clone();
        s.handle(Event::Job(old, JobEvent::Denoised(track)));
        assert!(s.result().is_none());
        assert!(s.busy().is_some());
    }

    #[test]
    fn breaking_progress_cancels_the_engine() {
        let audio = Audio::new(48_000, vec![vec![0.1; 10]]).unwrap();
        let effect = Effect::Denoise(1, audio, Settings::default());
        let done = run(effect, &Half, &Memory, &mut |_| ControlFlow::Break(()));
        assert!(matches!(done, Some(JobEvent::Failed(Error::Cancelled))));
    }

    #[test]
    fn a_failed_load_keeps_the_previous_track() {
        let mut s = Session::default();
        drive(&mut s, Event::Load("a.wav".into()));
        drive(&mut s, Event::Load("missing.wav".into()));
        assert_eq!(s.name(), "a.wav");
        assert_eq!(s.notice(), Some("no such file"));
        assert!(s.can_denoise());
    }

    #[test]
    fn clear_keeps_the_settings() {
        let mut s = Session::default();
        s.handle(Event::SetPitchFilter(false));
        drive(&mut s, Event::Load("a.wav".into()));
        s.handle(Event::Clear);
        assert!(s.source().is_none());
        assert!(!s.settings().pitch_filter);
    }
}
