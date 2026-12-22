use anyhow::{bail, Result};
use nnnoiseless::{
    engine::Engine, DenoiseState, FastEnhancer, FastEnhancerPreset, Resampler, Stream,
};

pub const MODELS: [&str; 5] = ["rnnoise", "tiny", "base", "small", "i10"];
const FRAME: usize = DenoiseState::FRAME_SIZE;

struct Classic {
    state: Box<DenoiseState<'static>>,
    frame: [f32; FRAME],
    used: usize,
    skip: usize,
    pending: usize,
}
impl Classic {
    fn new() -> Self {
        let state = DenoiseState::new();
        Self {
            skip: state.latency_frames(),
            state,
            frame: [0.; FRAME],
            used: 0,
            pending: 0,
        }
    }
    fn emit(&mut self, out: &mut Vec<f32>) {
        let mut clean = [0.; FRAME];
        self.state.process_frame(&mut clean, &self.frame);
        if self.skip > 0 {
            self.skip -= 1;
        } else {
            let n = self.pending.min(FRAME);
            out.extend(clean[..n].iter().map(|v| v / 32768.));
            self.pending -= n;
        }
        self.used = 0;
    }
}
impl Stream for Classic {
    type Error = std::io::Error;
    fn sample_rate(&self) -> usize {
        48000
    }
    fn latency_samples(&self) -> usize {
        self.state.latency_frames() * FRAME
    }
    fn reset(&mut self) {
        *self = Self::new();
    }
    fn process(&mut self, input: &[f32], out: &mut Vec<f32>) -> Result<(), Self::Error> {
        self.pending += input.len();
        for &x in input {
            self.frame[self.used] = x * 32768.;
            self.used += 1;
            if self.used == FRAME {
                self.emit(out);
            }
        }
        Ok(())
    }
    fn finish(&mut self, out: &mut Vec<f32>) -> Result<(), Self::Error> {
        while self.pending > 0 {
            self.frame[self.used..].fill(0.);
            self.emit(out);
        }
        Ok(())
    }
}

type Backend<E> = Box<dyn Stream<Error = E>>;
enum Model {
    Native(Backend<std::io::Error>),
    Ort(Box<FastEnhancer>),
}

macro_rules! asset {
    ($name:literal) => {
        include_bytes!(concat!("../models/", $name, ".onnx"))
    };
}
impl Model {
    fn load(name: &str) -> Result<Self> {
        use FastEnhancerPreset::*;
        let (preset, bytes): (_, &[u8]) = match name {
            "rnnoise" => return Ok(Self::Native(Box::new(Classic::new()))),
            "i10" => {
                return Ok(Self::Native(Box::new(Engine::from_bytes_verified(
                    asset!("i10"),
                )?)))
            }
            "tiny" => (Tiny, asset!("tiny")),
            "base" => (Base, asset!("base")),
            "small" => (Small, asset!("small")),
            _ => bail!("unknown model {name}, choose from {MODELS:?}"),
        };
        // The checked loader takes a path, then builds its session from memory.
        let dir = tempfile::tempdir()?;
        let path = dir.path().join("model.onnx");
        std::fs::write(&path, bytes)?;
        Ok(Self::Ort(Box::new(FastEnhancer::from_path(preset, path)?)))
    }
}

pub struct Pipeline {
    model: Model,
    converter: Option<Resampler>,
    mono: Vec<f32>,
}
impl Pipeline {
    pub fn new(name: &str, rate: u32) -> Result<Self> {
        let model = Model::load(name)?;
        let delay = match &model {
            Model::Native(m) => m.latency_samples(),
            Model::Ort(m) => m.latency_samples(),
        };
        eprintln!("{name} input={rate}Hz algorithmic_delay={delay} samples @48kHz");
        Ok(Self {
            model,
            converter: (rate != 48000).then(|| Resampler::new(rate as f64, 48000., 1)),
            mono: Vec::new(),
        })
    }
    pub fn push(&mut self, input: &[f32], last: bool, out: &mut Vec<f32>) -> Result<()> {
        let audio = if let Some(r) = &mut self.converter {
            self.mono.clear();
            r.process(input, &mut self.mono);
            if last {
                r.flush(&mut self.mono);
            }
            &self.mono[..]
        } else {
            input
        };
        fn run<S: Stream + ?Sized>(
            s: &mut S,
            audio: &[f32],
            last: bool,
            out: &mut Vec<f32>,
        ) -> Result<()> {
            s.process(audio, out)?;
            if last {
                s.finish(out)?;
            }
            Ok(())
        }
        match &mut self.model {
            Model::Native(m) => run(&mut **m, audio, last, out),
            Model::Ort(m) => run(&mut **m, audio, last, out),
        }
    }
}

#[test]
fn check_engine_compatibility() {
    for bytes in [asset!("tiny").as_slice(), asset!("base"), asset!("small")] {
        match Engine::from_bytes(bytes) {
            Ok(_) => panic!("unexpected i10 compatibility"),
            Err(e) => eprintln!("{e}"),
        }
    }
}

#[test]
fn partial_frames_preserve_duration() {
    for size in [1, 479, 480, 481, 1477, 48000] {
        let mut model = Pipeline::new("rnnoise", 48000).unwrap();
        let mut samples = Vec::new();
        for chunk in vec![0.025; size].chunks(137) {
            model.push(chunk, false, &mut samples).unwrap();
        }
        model.push(&[], true, &mut samples).unwrap();
        assert_eq!(samples.len(), size);
    }
}
