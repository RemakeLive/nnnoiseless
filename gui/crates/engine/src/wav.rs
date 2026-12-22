use gui_core::{Audio, AudioStore, Error};
use hound::{SampleFormat, WavReader, WavSpec, WavWriter};
use std::path::Path;

/// Reads integer and 32-bit float WAV files, and writes 16-bit PCM.
pub struct WavStore;

fn error(path: &Path, e: hound::Error) -> Error {
    Error::Io(format!("{}: {e}", path.display()))
}

impl AudioStore for WavStore {
    fn load(&self, path: &Path) -> Result<Audio, Error> {
        let fail = |e| error(path, e);
        let mut reader = WavReader::open(path).map_err(fail)?;
        let spec = reader.spec();
        let samples: Vec<f32> = match spec.sample_format {
            SampleFormat::Float => reader.samples::<f32>().collect::<Result<_, _>>(),
            SampleFormat::Int => {
                let scale = (1u64 << (spec.bits_per_sample.max(1) - 1)) as f32;
                reader
                    .samples::<i32>()
                    .map(|s| s.map(|s| s as f32 / scale))
                    .collect()
            }
        }
        .map_err(fail)?;
        if samples.iter().any(|s| !s.is_finite()) {
            return Err(Error::Invalid("the WAV contains non-finite samples".into()));
        }
        let count = spec.channels as usize;
        let channels = (0..count)
            .map(|c| samples.iter().skip(c).step_by(count).copied().collect())
            .collect();
        Audio::new(spec.sample_rate, channels)
    }

    fn save(&self, path: &Path, audio: &Audio) -> Result<(), Error> {
        let fail = |e| error(path, e);
        let channels = u16::try_from(audio.channels().len())
            .map_err(|_| Error::Invalid("too many channels".into()))?;
        let spec = WavSpec {
            channels,
            sample_rate: audio.rate(),
            bits_per_sample: 16,
            sample_format: SampleFormat::Int,
        };
        let mut writer = WavWriter::create(path, spec).map_err(fail)?;
        for i in 0..audio.frames() {
            for channel in audio.channels() {
                // Float to integer casts saturate, which clips overloads.
                let sample = (channel[i] * 32_768.0).round() as i16;
                writer.write_sample(sample).map_err(fail)?;
            }
        }
        writer.finalize().map_err(fail)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn stereo_round_trip_clips_overloads() {
        let path = std::env::temp_dir().join(format!("nnnoiseless-gui-{}.wav", std::process::id()));
        let audio = Audio::new(44_100, vec![vec![0.5, -0.25], vec![2.0, -2.0]]).unwrap();
        WavStore.save(&path, &audio).unwrap();
        let back = WavStore.load(&path);
        std::fs::remove_file(&path).unwrap();
        let back = back.unwrap();
        assert_eq!(back.rate(), 44_100);
        assert_eq!(back.channels()[0], [0.5, -0.25]);
        assert_eq!(back.channels()[1], [32_767.0 / 32_768.0, -1.0]);
    }

    #[test]
    fn missing_files_report_their_path() {
        let e = WavStore.load(Path::new("/nope/a.wav")).unwrap_err();
        assert!(e.to_string().contains("/nope/a.wav"));
    }
}
