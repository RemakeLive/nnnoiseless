use anyhow::{bail, Result};
use nnnoiseless::{engine::Engine, DenoiseState, Resampler, Stream};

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

type Model = Box<dyn Stream<Error = std::io::Error>>;

macro_rules! asset {
    ($name:literal) => {
        include_bytes!(concat!("../models/", $name, ".onnx"))
    };
}
fn load(name: &str) -> Result<Model> {
    let engine = match name {
        "rnnoise" => return Ok(Box::new(Classic::new())),
        "i10" => Engine::from_bytes_verified(asset!("i10"))?,
        "tiny" => Engine::from_bytes(asset!("tiny"))?,
        "base" => Engine::from_bytes(asset!("base"))?,
        "small" => Engine::from_bytes(asset!("small"))?,
        _ => bail!("unknown model {name}, choose from {MODELS:?}"),
    };
    Ok(Box::new(engine))
}

pub struct Pipeline {
    model: Model,
    converter: Option<Resampler>,
    mono: Vec<f32>,
}
impl Pipeline {
    pub fn new(name: &str, rate: u32) -> Result<Self> {
        let model = load(name)?;
        let delay = model.latency_samples();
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
        self.model.process(audio, out)?;
        if last {
            self.model.finish(out)?;
        }
        Ok(())
    }
}

#[test]
fn student_streams_drain_and_reset() {
    for name in &MODELS[1..] {
        let mut model = load(name).unwrap();
        assert_eq!(
            model.latency_samples(),
            if *name == "i10" { 704 } else { 512 }
        );
        let input = vec![0.02; 1499];
        let mut expected = Vec::new();
        model.process(&input, &mut expected).unwrap();
        model.finish(&mut expected).unwrap();
        assert_eq!(expected.len(), input.len());
        model.reset();
        let mut actual = Vec::new();
        for chunk in input.chunks(137) {
            model.process(chunk, &mut actual).unwrap();
        }
        model.finish(&mut actual).unwrap();
        assert_eq!(actual, expected);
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
