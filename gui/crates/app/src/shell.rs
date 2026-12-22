//! Connects the pure session to iced: threads, file dialogs and messages.

use crate::view;
use gui_core::{run, AudioStore, Denoiser, Effect, Error, Event, JobEvent, JobId, Session};
use iced::{futures::channel::mpsc, Element, Task};
use std::{
    ops::ControlFlow,
    panic::{catch_unwind, AssertUnwindSafe},
    path::PathBuf,
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc,
    },
};

#[derive(Clone, Debug)]
pub enum Message {
    Session(Event),
    PickInput,
    PickOutput,
    /// A dialog closed without a choice.
    Dismissed,
}

pub struct Shell {
    session: Session,
    denoiser: Arc<dyn Denoiser>,
    store: Arc<dyn AudioStore>,
    /// Stops the current job when set.
    cancel: Arc<AtomicBool>,
}

impl Shell {
    pub fn boot(
        denoiser: Arc<dyn Denoiser>,
        store: Arc<dyn AudioStore>,
        input: Option<PathBuf>,
    ) -> (Self, Task<Message>) {
        let mut shell = Self {
            session: Session::default(),
            denoiser,
            store,
            cancel: Arc::default(),
        };
        let task = input.map_or(Task::none(), |path| {
            shell.update(Message::Session(Event::Load(path)))
        });
        (shell, task)
    }

    pub fn view(&self) -> Element<'_, Message> {
        view::root(&self.session, self.denoiser.name())
    }

    pub fn update(&mut self, message: Message) -> Task<Message> {
        match message {
            Message::Session(event) => match self.session.handle(event) {
                Some(Effect::Cancel(_)) => {
                    self.cancel.store(true, Ordering::Relaxed);
                    Task::none()
                }
                Some(effect) => self.spawn(effect),
                None => Task::none(),
            },
            Message::PickInput => Task::perform(
                rfd::AsyncFileDialog::new()
                    .add_filter("WAV", &["wav", "WAV"])
                    .pick_file(),
                |file| picked(file, Event::Load),
            ),
            Message::PickOutput => {
                let stem = PathBuf::from(self.session.name());
                let stem = stem.file_stem().unwrap_or_default().to_string_lossy();
                Task::perform(
                    rfd::AsyncFileDialog::new()
                        .add_filter("WAV", &["wav"])
                        .set_file_name(format!("{stem}-denoised.wav"))
                        .save_file(),
                    |file| picked(file, Event::Save),
                )
            }
            Message::Dismissed => Task::none(),
        }
    }

    /// Runs an effect on its own thread and streams its events back.
    fn spawn(&mut self, effect: Effect) -> Task<Message> {
        let id = match &effect {
            Effect::Load(id, _) | Effect::Denoise(id, ..) | Effect::Save(id, ..) => *id,
            Effect::Cancel(_) => return Task::none(),
        };
        // A fresh flag, so a cancelled job that is still winding down stays cancelled.
        self.cancel = Arc::default();
        let cancel = Arc::clone(&self.cancel);
        let (denoiser, store) = (Arc::clone(&self.denoiser), Arc::clone(&self.store));
        let (sender, receiver) = mpsc::unbounded();
        std::thread::spawn(move || {
            // The receiver is gone only when the application is closing.
            let send = |event| drop(sender.unbounded_send((id, event)));
            let mut last = 0.0;
            let mut progress = |p: f32| {
                if cancel.load(Ordering::Relaxed) {
                    return ControlFlow::Break(());
                }
                if p - last >= 0.01 {
                    last = p;
                    send(JobEvent::Progress(p));
                }
                ControlFlow::Continue(())
            };
            let job = || run(effect, &*denoiser, &*store, &mut progress);
            // Without this a panic would leave the interface busy forever.
            let done = catch_unwind(AssertUnwindSafe(job)).unwrap_or_else(|_| {
                let error = Error::Invalid("the job stopped unexpectedly".into());
                Some(JobEvent::Failed(error))
            });
            if let Some(event) = done {
                send(event);
            }
        });
        Task::run(receiver, |(id, event): (JobId, JobEvent)| {
            Message::Session(Event::Job(id, event))
        })
    }
}

fn picked(file: Option<rfd::FileHandle>, event: fn(PathBuf) -> Event) -> Message {
    file.map_or(Message::Dismissed, |f| {
        Message::Session(event(f.path().to_owned()))
    })
}

#[cfg(test)]
mod tests {
    use super::*;
    use gui_core::{Audio, Param, Progress, Settings, Track};
    use iced_test::Simulator;
    use std::path::Path;

    struct Fake;
    impl Denoiser for Fake {
        fn name(&self) -> &str {
            "Fake"
        }
        fn denoise(&self, a: &Audio, _: &Settings, _: Progress<'_>) -> Result<Audio, Error> {
            Ok(a.with_gain_db(-9.0))
        }
    }
    impl AudioStore for Fake {
        fn load(&self, _: &Path) -> Result<Audio, Error> {
            let wave = |i: usize| {
                let t = i as f32 / 48_000.0;
                (t * 1_400.0).sin() * (0.15 + 0.6 * (t * 5.0).sin().powi(6)) * (1.0 - t * 0.2)
            };
            let left: Vec<f32> = (0..144_000).map(wave).collect();
            let right = left.iter().map(|s| s * 0.6).collect();
            Audio::new(48_000, vec![left, right])
        }
        fn save(&self, _: &Path, _: &Audio) -> Result<(), Error> {
            Ok(())
        }
    }

    fn shell() -> Shell {
        Shell::boot(Arc::new(Fake), Arc::new(Fake), None).0
    }

    fn ui(shell: &Shell) -> Simulator<'_, Message> {
        Simulator::with_size(Default::default(), gui_tokens::size::WINDOW, shell.view())
    }

    fn click(shell: &Shell, text: &str) -> Vec<Message> {
        let mut ui = ui(shell);
        ui.click(text).unwrap_or_else(|e| panic!("{text}: {e}"));
        ui.into_messages().collect()
    }

    /// Runs the effect of an event right away instead of on a thread.
    fn drive(shell: &mut Shell, id: JobId, event: Event) {
        let effect = shell.session.handle(event).unwrap();
        let done = run(effect, &Fake, &Fake, &mut |_| ControlFlow::Continue(()));
        shell.session.handle(Event::Job(id, done.unwrap()));
    }

    #[test]
    fn buttons_send_their_events_only_when_available() {
        let mut shell = shell();
        assert!(click(&shell, "DENOISE").is_empty());
        assert!(matches!(
            click(&shell, "RESET")[..],
            [Message::Session(Event::ResetSettings)]
        ));

        drive(&mut shell, 1, Event::Load("voice.wav".into()));
        assert!(matches!(
            click(&shell, "DENOISE")[..],
            [Message::Session(Event::Denoise)]
        ));

        shell.session.handle(Event::Denoise);
        assert!(matches!(
            click(&shell, "CANCEL")[..],
            [Message::Session(Event::Cancel)]
        ));
    }

    /// Set `GUI_SNAPSHOT_DIR` to an empty directory to write one PNG per state.
    #[test]
    fn every_state_renders() {
        let directory = std::env::var_os("GUI_SNAPSHOT_DIR").map(PathBuf::from);
        let capture = |shell: &Shell, name: &str| {
            let image = ui(shell).snapshot(&gui_widgets::theme()).unwrap();
            if let Some(directory) = &directory {
                assert!(image.matches_image(directory.join(name)).unwrap());
            }
        };
        let mut shell = shell();
        capture(&shell, "empty");
        drive(&mut shell, 1, Event::Load("voice.wav".into()));
        capture(&shell, "loaded");
        shell.session.handle(Event::Denoise);
        shell.session.handle(Event::Job(2, JobEvent::Progress(0.6)));
        capture(&shell, "busy");
        let track = shell.session.source().unwrap().audio.with_gain_db(-9.0);
        let done = JobEvent::Denoised(Track::new(track));
        shell.session.handle(Event::Job(2, done));
        shell
            .session
            .handle(Event::SetParam(Param::MaxAttenuation, 0.4));
        shell
            .session
            .handle(Event::SetParam(Param::VadThreshold, 0.3));
        shell.session.handle(Event::SetParam(Param::Lookahead, 0.2));
        capture(&shell, "stale");
    }
}
