//! RNNoise models, which work on 480-sample frames and honor every parameter.

use crate::stream::resample;
use gui_core::{
    Audio, ChannelLink, DenoiseStream, Error, ModelId, Param, Progress, Settings, STREAM_RATE,
};
use nnnoiseless::{DenoiseParams, DenoiseState, MultiDenoiser, RnnModel};

const FRAME: usize = DenoiseState::FRAME_SIZE;
/// RNNoise expects samples on the scale of 16-bit PCM.
const SCALE: f32 = 32_768.0;
const FRAMES_PER_REPORT: usize = 50;

fn params(s: &Settings) -> DenoiseParams {
    let p = DenoiseParams::default()
        .vad_threshold(s.get(Param::VadThreshold))
        .lookahead(s.get(Param::Lookahead) as usize)
        .gain_decay(s.get(Param::GainDecay))
        .gain_rise(s.get(Param::GainRise))
        .silence_gain_decay(s.get(Param::SilenceDecay))
        .pitch_interval(s.get(Param::PitchInterval) as usize)
        .pitch_filter(s.pitch_filter)
        .phase_compensation(s.phase_compensation);
    match s.max_attenuation_db() {
        Some(db) => p.max_attenuation_db(db),
        None => p,
    }
}

/// Processes a file with the gains of its channels linked. The result is always 48 kHz.
pub(crate) fn denoise(
    model: &RnnModel,
    audio: &Audio,
    settings: &Settings,
    progress: Progress<'_>,
) -> Result<Audio, Error> {
    let input: Vec<Vec<f32>> = audio
        .channels()
        .iter()
        .map(|c| resample(c, audio.rate()))
        .collect();
    let link = match settings.link {
        ChannelLink::Independent => nnnoiseless::ChannelLink::Independent,
        ChannelLink::Max => nnnoiseless::ChannelLink::Max,
        ChannelLink::Mean => nnnoiseless::ChannelLink::Mean,
    };
    let count = input.len();
    let len = input[0].len();
    let mut denoiser = MultiDenoiser::with_model(count, link, model, params(settings));
    let latency = denoiser.latency_frames();
    // Run past the end so that the delayed tail comes out.
    let total = len.div_ceil(FRAME) + latency;

    let mut output = vec![Vec::with_capacity(total * FRAME); count];
    let mut frames_in = vec![[0f32; FRAME]; count];
    let mut frames_out = vec![[0f32; FRAME]; count];
    for i in 0..total {
        for (frame, samples) in frames_in.iter_mut().zip(&input) {
            let start = (i * FRAME).min(len);
            let end = (start + FRAME).min(len);
            frame.fill(0.0);
            for (f, s) in frame.iter_mut().zip(&samples[start..end]) {
                *f = s * SCALE;
            }
        }
        let refs: Vec<&[f32]> = frames_in.iter().map(|f| &f[..]).collect();
        let mut outs: Vec<&mut [f32]> = frames_out.iter_mut().map(|f| &mut f[..]).collect();
        denoiser.process_frame(&mut outs, &refs);
        if i >= latency {
            for (out, frame) in output.iter_mut().zip(&frames_out) {
                out.extend(frame.iter().map(|s| s / SCALE));
            }
        }
        if i % FRAMES_PER_REPORT == 0 && progress(i as f32 / total as f32).is_break() {
            return Err(Error::Cancelled);
        }
    }
    for channel in &mut output {
        channel.truncate(len);
    }
    Audio::new(STREAM_RATE, output)
}

/// RNNoise as a stream of arbitrary blocks.
pub(crate) struct RnnoiseStream {
    state: Box<DenoiseState<'static>>,
    model: ModelId,
    params: DenoiseParams,
    lookahead: f32,
    pending: Vec<f32>,
    /// Frames of output to discard until it lines up with the input.
    skip: usize,
    /// Samples taken in and not yet given out.
    owed: usize,
    speech: f32,
}

impl RnnoiseStream {
    pub fn new(model: RnnModel, settings: &Settings) -> Self {
        let params = params(settings);
        let mut state = DenoiseState::from_model(model);
        state.set_params(params);
        Self {
            skip: state.latency_frames(),
            state,
            model: settings.model.clone(),
            params,
            lookahead: settings.get(Param::Lookahead),
            pending: Vec::with_capacity(FRAME),
            owed: 0,
            speech: 0.0,
        }
    }

    fn frame(&mut self, output: &mut Vec<f32>) {
        let mut frame = [0.0; FRAME];
        self.pending.resize(FRAME, 0.0);
        self.speech = self.state.process_frame(&mut frame, &self.pending);
        self.pending.clear();
        if self.skip > 0 {
            self.skip -= 1;
            return;
        }
        let count = self.owed.min(FRAME);
        output.extend(frame[..count].iter().map(|s| s / SCALE));
        self.owed -= count;
    }
}

impl DenoiseStream for RnnoiseStream {
    fn process(&mut self, mut input: &[f32], output: &mut Vec<f32>) -> Result<(), Error> {
        self.owed += input.len();
        while !input.is_empty() {
            let take = input.len().min(FRAME - self.pending.len());
            self.pending.extend(input[..take].iter().map(|s| s * SCALE));
            input = &input[take..];
            if self.pending.len() == FRAME {
                self.frame(output);
            }
        }
        Ok(())
    }

    fn finish(&mut self, output: &mut Vec<f32>) -> Result<(), Error> {
        while self.owed > 0 {
            self.frame(output);
        }
        Ok(())
    }

    fn update(&mut self, settings: &Settings) -> bool {
        // A new lookahead changes the latency, which would break the alignment.
        if settings.model != self.model || settings.get(Param::Lookahead) != self.lookahead {
            return false;
        }
        let params = params(settings);
        if params != self.params {
            self.state.set_params(params);
            self.params = params;
        }
        true
    }

    fn latency_samples(&self) -> usize {
        self.state.latency_frames() * FRAME
    }

    fn speech(&self) -> Option<f32> {
        Some(self.speech)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::ops::ControlFlow;

    fn noise(n: usize) -> Vec<f32> {
        let mut seed = 1u32;
        (0..n)
            .map(|_| {
                seed = seed.wrapping_mul(1664525).wrapping_add(1013904223);
                ((seed >> 16) as f32 / 32_768.0 - 1.0) * 0.1
            })
            .collect()
    }

    fn settings() -> Settings {
        Settings::new(ModelId::BuiltIn("rnnoise"))
    }

    fn run(audio: &Audio, settings: &Settings) -> Audio {
        let mut go = |_| ControlFlow::Continue(());
        denoise(&RnnModel::default(), audio, settings, &mut go).unwrap()
    }

    #[test]
    fn mono_matches_the_library_reference() {
        let input = noise(48_123);
        let mut settings = settings();
        settings.set(Param::Lookahead, 2.0);
        let audio = Audio::new(STREAM_RATE, vec![input.clone()]).unwrap();
        let ours = run(&audio, &settings);
        let scaled: Vec<f32> = input.iter().map(|s| s * SCALE).collect();
        let reference =
            nnnoiseless::denoise_offline(DenoiseParams::default().lookahead(2), &scaled);
        assert_eq!(ours.frames(), reference.len());
        for (a, b) in ours.channels()[0].iter().zip(&reference) {
            assert_eq!(*a, b / SCALE);
        }
    }

    #[test]
    fn noise_is_reduced_and_duration_survives_resampling() {
        let audio = Audio::new(44_100, vec![noise(44_100), noise(44_100)]).unwrap();
        let out = run(&audio, &settings());
        assert_eq!((out.rate(), out.frames()), (STREAM_RATE, 48_000));
        assert_eq!(out.channels().len(), 2);
        let energy = |c: &[f32]| c.iter().map(|s| s * s).sum::<f32>() / c.len() as f32;
        // The model only removes part of pure white noise, about 14% of this energy.
        let ratio = energy(&out.channels()[0]) / energy(&audio.channels()[0]);
        assert!((0.5..0.95).contains(&ratio), "{ratio}");
    }

    #[test]
    fn progress_can_cancel() {
        let audio = Audio::new(STREAM_RATE, vec![noise(48_000)]).unwrap();
        let mut stop = |_| ControlFlow::Break(());
        let result = denoise(&RnnModel::default(), &audio, &settings(), &mut stop);
        assert_eq!(result, Err(Error::Cancelled));
    }
}
