use gui_core::{Audio, ChannelLink, Denoiser, Error, Param, Progress, Settings};
use nnnoiseless::{DenoiseParams, DenoiseState, MultiDenoiser, Resampler};

const RATE: u32 = 48_000;
const FRAME: usize = DenoiseState::FRAME_SIZE;
/// RNNoise expects samples on the scale of 16-bit PCM.
const SCALE: f32 = 32_768.0;
const FRAMES_PER_REPORT: usize = 50;

/// The built-in RNNoise model. The result is always 48 kHz.
pub struct Rnnoise;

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

/// One channel at 48 kHz on the 16-bit scale.
fn prepare(samples: &[f32], rate: u32) -> Vec<f32> {
    let mut out: Vec<f32> = samples.iter().map(|s| s * SCALE).collect();
    if rate != RATE {
        let mut resampler = Resampler::to_denoiser_rate(rate as f64, 1);
        let input = std::mem::take(&mut out);
        resampler.process(&input, &mut out);
        resampler.flush(&mut out);
        let expected = (samples.len() as f64 * RATE as f64 / rate as f64).round() as usize;
        out.resize(expected.max(1), 0.0);
    }
    out
}

impl Denoiser for Rnnoise {
    fn name(&self) -> &str {
        "RNNoise"
    }

    fn denoise(
        &self,
        audio: &Audio,
        settings: &Settings,
        progress: Progress<'_>,
    ) -> Result<Audio, Error> {
        let input: Vec<Vec<f32>> = audio
            .channels()
            .iter()
            .map(|c| prepare(c, audio.rate()))
            .collect();
        let link = match settings.link {
            ChannelLink::Independent => nnnoiseless::ChannelLink::Independent,
            ChannelLink::Max => nnnoiseless::ChannelLink::Max,
            ChannelLink::Mean => nnnoiseless::ChannelLink::Mean,
        };
        let count = input.len();
        let len = input[0].len();
        let mut denoiser = MultiDenoiser::with_params(count, link, params(settings));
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
                frame[..end - start].copy_from_slice(&samples[start..end]);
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
        Audio::new(RATE, output)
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

    fn denoise(audio: &Audio, settings: &Settings) -> Audio {
        Rnnoise
            .denoise(audio, settings, &mut |_| ControlFlow::Continue(()))
            .unwrap()
    }

    #[test]
    fn mono_matches_the_library_reference() {
        let input = noise(48_123);
        let mut settings = Settings::default();
        settings.set(Param::Lookahead, 2.0);
        let ours = denoise(&Audio::new(RATE, vec![input.clone()]).unwrap(), &settings);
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
        let out = denoise(&audio, &Settings::default());
        assert_eq!((out.rate(), out.frames()), (RATE, 48_000));
        assert_eq!(out.channels().len(), 2);
        let energy = |c: &[f32]| c.iter().map(|s| s * s).sum::<f32>() / c.len() as f32;
        // The model only removes part of pure white noise, about 14% of this energy.
        let ratio = energy(&out.channels()[0]) / energy(&audio.channels()[0]);
        assert!((0.5..0.95).contains(&ratio), "{ratio}");
    }

    #[test]
    fn progress_can_cancel() {
        let audio = Audio::new(RATE, vec![noise(48_000)]).unwrap();
        let result = Rnnoise.denoise(
            &audio,
            &Settings::default(),
            &mut |_| ControlFlow::Break(()),
        );
        assert_eq!(result, Err(Error::Cancelled));
    }
}
