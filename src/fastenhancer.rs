//! Optional CPU backend for the pinned FastEnhancer Students ONNX exports.

use std::{fmt, fs, path::Path, str::FromStr};

use ort::{
    session::Session,
    value::{Outlet, TensorElementType, TensorRef, ValueType},
};
use sha2::{Digest, Sha256};

/// Native sample rate of the FastEnhancer Students graphs.
pub const FASTENHANCER_SAMPLE_RATE: u32 = 48_000;

macro_rules! presets {
    ($($variant:ident, $name:literal, $hash:literal, $hop:literal, $delay:literal, $caches:literal;)+) => {
        /// FastEnhancer Students models from releases v1.4.0 and v1.5.0, each pinned by SHA-256.
        #[derive(Clone, Copy, Debug, Eq, PartialEq)]
        pub enum FastEnhancerPreset {
            $(#[doc = concat!("The ", $name, " export.")] $variant,)+
        }
        impl FastEnhancerPreset {
            /// All supported exports, in order of increasing model size.
            pub const ALL: [Self; 12] = [$(Self::$variant,)+];
            /// The CLI name and model filename stem.
            pub const fn name(self) -> &'static str {
                match self { $(Self::$variant => $name,)+ }
            }
            /// The pinned ONNX artifact's SHA-256, in lowercase hexadecimal.
            pub const fn sha256(self) -> &'static str {
                match self { $(Self::$variant => $hash,)+ }
            }
            /// Minimum number of new samples per model invocation.
            pub const fn hop_size(self) -> usize {
                match self { $(Self::$variant => $hop,)+ }
            }
            /// Number of raw leading output samples that must be discarded to align the stream.
            pub const fn delay_samples(self) -> usize {
                match self { $(Self::$variant => $delay,)+ }
            }
            const fn cache_count(self) -> usize {
                match self { $(Self::$variant => $caches,)+ }
            }
        }
        impl FromStr for FastEnhancerPreset {
            type Err = FastEnhancerError;
            fn from_str(name: &str) -> Result<Self, Self::Err> {
                match name {
                    $($name => Ok(Self::$variant),)+
                    _ => Err(FastEnhancerError::new(format!("unknown FastEnhancer preset: {name}"))),
                }
            }
        }
    };
}

presets! {
    Tiny, "tiny", "e1cbd1ee493dd5ee3a2168925b197769d8a287cc5bfd403a1961bf92769af81e", 512, 512, 4;
    Base, "base", "1875884b9643d5e41024cd108cf180a6223e7a499d3252f03fd9afa9d8ea703d", 512, 512, 5;
    Small, "small", "02986810bd4ecfa0b1faf3d69cf874739068ab8579f6e8ebf0671cd102f0bf86", 512, 512, 5;
    Tono9, "tono9", "6719406c2cf523446a444d626dd18c16aa0a6ee699849122b991ee9b911f70c8", 320, 704, 6;
    Sala75, "sala75", "043dc8e21cfeb628b98477514e0b51d46536a5dcbab847ab3dbcd9639bc83320", 320, 704, 6;
    Mix90, "mix90", "5ccb219e92ca15ec3226d8f89745ef89f4c2abc4bf71465c1fd123ec9bf8b7e6", 320, 704, 6;
    SpeechV9, "medium-speech-v9", "215aa4308321ffb2d5beb08320df4e6b2570033dd9b52b7f80fd666d812da315", 320, 704, 6;
    Rts, "rts", "f91f3c61167415a5db5421b0147489c473f0730e810349aeec8115cd6f4968d5", 320, 704, 6;
    Dry, "dry", "d35280a6c1aca6b7f89d97df8a2db44acdd15dde39bf7921b05d74f733003660", 320, 704, 6;
    I10, "i10", "1eefebfee4f1f2ce1c8227649d2f4b2873e61323b7c03128cf44762cad828000", 320, 704, 6;
    Rb50, "rb50", "1228ab7860fcc03eb436ebcca21dc9b90a5e9cc1bff026aff5ddaec68328a880", 320, 704, 6;
    Rc05, "rc05", "e46321769b5e76e44f35a95536a7c0cf3353f08d9cafa5cdc445acff0ec9b7b2", 320, 704, 6;
}

/// A model, runtime, or stream error from FastEnhancer.
#[derive(Debug)]
pub struct FastEnhancerError(String);

impl FastEnhancerError {
    fn new(message: impl Into<String>) -> Self {
        Self(message.into())
    }
}

impl fmt::Display for FastEnhancerError {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

impl std::error::Error for FastEnhancerError {}

impl From<ort::Error> for FastEnhancerError {
    fn from(error: ort::Error) -> Self {
        Self::new(error.to_string())
    }
}

struct Cache {
    input: String,
    output: String,
    shape: Vec<i64>,
    state: Vec<f32>,
    next: Vec<f32>,
}

/// A single causal FastEnhancer stream consuming normalized mono 48 kHz samples.
///
/// Unlike RNNoise, this API expects normalized floating-point PCM (nominally
/// -1 to 1). Output is not clipped or limited. Each instance owns its inference
/// session, fresh recurrent state, and buffering. Use one instance per stream.
pub struct FastEnhancer {
    preset: FastEnhancerPreset,
    session: Session,
    cache: Vec<Cache>,
    frame: Vec<f32>,
    pending: usize,
    remaining: usize,
    skip: usize,
    finished: bool,
    failed: bool,
}

fn tensor_shape(outlet: &Outlet) -> Result<&[i64], FastEnhancerError> {
    match outlet.dtype() {
        ValueType::Tensor {
            ty: TensorElementType::Float32,
            shape,
            ..
        } if !shape.is_empty() && shape.iter().all(|n| *n > 0) => Ok(shape),
        _ => Err(FastEnhancerError::new(format!(
            "{} must be a fixed-shape float32 tensor",
            outlet.name()
        ))),
    }
}

fn outlet<'a>(outlets: &'a [Outlet], name: &str) -> Result<&'a Outlet, FastEnhancerError> {
    outlets
        .iter()
        .find(|value| value.name() == name)
        .ok_or_else(|| FastEnhancerError::new(format!("missing ONNX tensor: {name}")))
}

fn runtime() -> Result<(), FastEnhancerError> {
    let path = std::env::var_os("ORT_DYLIB_PATH")
        .filter(|value| !value.is_empty())
        .ok_or_else(|| FastEnhancerError::new(
            "FastEnhancer requires ONNX Runtime 1.24 or later; set ORT_DYLIB_PATH to the CPU runtime library",
        ))?;
    let path = Path::new(&path);
    if !path.is_absolute() || !path.is_file() {
        return Err(FastEnhancerError::new(
            "ORT_DYLIB_PATH must be an absolute path to an existing ONNX Runtime library",
        ));
    }
    ort::init_from(path)
        .map_err(|error| FastEnhancerError::new(format!("could not load ONNX Runtime: {error}")))?
        .commit();
    Ok(())
}

impl FastEnhancer {
    /// Load a pinned ONNX preset from a local file and start a fresh stream.
    ///
    /// Set ORT_DYLIB_PATH to the absolute path to a trusted ONNX Runtime CPU
    /// library (version 1.24 or later) before initializing ONNX Runtime in this
    /// process. No libraries or weights are downloaded automatically.
    pub fn from_path(
        preset: FastEnhancerPreset,
        path: impl AsRef<Path>,
    ) -> Result<Self, FastEnhancerError> {
        let path = path.as_ref();
        let bytes = fs::read(path).map_err(|error| {
            FastEnhancerError::new(format!("could not read {}: {error}", path.display()))
        })?;
        if format!("{:x}", Sha256::digest(&bytes)) != preset.sha256() {
            return Err(FastEnhancerError::new(format!(
                "SHA-256 mismatch for the {} preset: {}",
                preset.name(),
                path.display()
            )));
        }
        runtime()?;
        let session = Session::builder()?
            .with_no_environment_execution_providers()
            .map_err(|e| FastEnhancerError::new(e.to_string()))?;
        let session = session
            .with_intra_threads(1)
            .map_err(|e| FastEnhancerError::new(e.to_string()))?;
        let mut session = session
            .with_inter_threads(1)
            .map_err(|e| FastEnhancerError::new(e.to_string()))?;
        let session = session.commit_from_memory(&bytes)?;
        let inputs = session.inputs();
        let outputs = session.outputs();
        let hop = preset.hop_size();
        if inputs.len() != preset.cache_count() + 1
            || outputs.len() != inputs.len()
            || tensor_shape(outlet(inputs, "wav_in")?)? != [1, hop as i64]
            || tensor_shape(outlet(outputs, "wav_out")?)? != [1, hop as i64]
        {
            return Err(FastEnhancerError::new("unexpected ONNX stream signature"));
        }
        let mut cache = Vec::with_capacity(inputs.len() - 1);
        for index in 0..inputs.len() - 1 {
            let input = format!("cache_in_{index}");
            let output = format!("cache_out_{index}");
            let shape = tensor_shape(outlet(inputs, &input)?)?;
            if shape != tensor_shape(outlet(outputs, &output)?)?
                || (index < 2 && shape != [1, preset.delay_samples() as i64])
            {
                return Err(FastEnhancerError::new(format!(
                    "unexpected cache shape: {input}"
                )));
            }
            let len = shape
                .iter()
                .try_fold(1_usize, |n, &dim| n.checked_mul(dim as usize))
                .ok_or_else(|| FastEnhancerError::new("ONNX cache is too large"))?;
            cache.push(Cache {
                input,
                output,
                shape: shape.to_vec(),
                state: vec![0.0; len],
                next: vec![0.0; len],
            });
        }
        Ok(Self {
            preset,
            session,
            cache,
            frame: vec![0.0; hop],
            pending: 0,
            remaining: 0,
            skip: preset.delay_samples(),
            finished: false,
            failed: false,
        })
    }

    /// The preset loaded in this stream.
    pub fn preset(&self) -> FastEnhancerPreset {
        self.preset
    }

    /// Clear the recurrent state and discard buffered audio without reloading the model.
    pub fn reset(&mut self) {
        for cache in &mut self.cache {
            cache.state.fill(0.0);
        }
        self.pending = 0;
        self.remaining = 0;
        self.skip = self.preset.delay_samples();
        self.finished = false;
        self.failed = false;
    }

    /// Accept a chunk of any length and append the available aligned audio to output.
    ///
    /// A new stream may produce nothing until enough samples have arrived.
    /// If the runtime returns an error, earlier successful hops may already
    /// have appended samples. Call reset before using that stream again.
    pub fn process(
        &mut self,
        mut input: &[f32],
        output: &mut Vec<f32>,
    ) -> Result<(), FastEnhancerError> {
        if self.finished || self.failed {
            return Err(FastEnhancerError::new(
                "reset the FastEnhancer stream before processing again",
            ));
        }
        if input.iter().any(|value| !value.is_finite()) {
            return Err(FastEnhancerError::new(
                "FastEnhancer input contains non-finite samples",
            ));
        }
        while !input.is_empty() {
            let take = input.len().min(self.frame.len() - self.pending);
            self.frame[self.pending..self.pending + take].copy_from_slice(&input[..take]);
            self.pending += take;
            self.remaining += take;
            input = &input[take..];
            if self.pending == self.frame.len() {
                self.emit(output)?;
            }
        }
        Ok(())
    }

    /// Zero-pad and drain only the delayed input samples, preserving exact duration.
    ///
    /// Calling finish again is a no-op. Call reset before starting another stream.
    pub fn finish(&mut self, output: &mut Vec<f32>) -> Result<(), FastEnhancerError> {
        if self.failed {
            return Err(FastEnhancerError::new(
                "reset the failed FastEnhancer stream",
            ));
        }
        while self.remaining > 0 {
            self.frame[self.pending..].fill(0.0);
            self.emit(output)?;
        }
        self.finished = true;
        Ok(())
    }

    fn emit(&mut self, output: &mut Vec<f32>) -> Result<(), FastEnhancerError> {
        self.failed = true;
        let wav = TensorRef::from_array_view(([1_usize, self.frame.len()], self.frame.as_slice()))?;
        let mut inputs = Vec::with_capacity(self.cache.len() + 1);
        inputs.push(("wav_in", wav));
        for cache in &self.cache {
            let value =
                TensorRef::from_array_view((cache.shape.as_slice(), cache.state.as_slice()))?;
            inputs.push((cache.input.as_str(), value));
        }
        let results = self.session.run(inputs)?;
        let wav = result(&results, "wav_out", self.frame.len())?;
        for cache in &mut self.cache {
            cache
                .next
                .copy_from_slice(result(&results, &cache.output, cache.state.len())?);
        }
        let skip = self.skip.min(wav.len());
        self.skip -= skip;
        let count = (wav.len() - skip).min(self.remaining);
        output.extend_from_slice(&wav[skip..skip + count]);
        self.remaining -= count;
        self.pending = 0;
        for cache in &mut self.cache {
            std::mem::swap(&mut cache.state, &mut cache.next);
        }
        self.failed = false;
        Ok(())
    }
}

impl crate::Stream for FastEnhancer {
    type Error = FastEnhancerError;

    fn sample_rate(&self) -> usize {
        FASTENHANCER_SAMPLE_RATE as usize
    }

    fn latency_samples(&self) -> usize {
        self.preset.delay_samples()
    }

    fn process(&mut self, input: &[f32], output: &mut Vec<f32>) -> Result<(), FastEnhancerError> {
        FastEnhancer::process(self, input, output)
    }

    fn finish(&mut self, output: &mut Vec<f32>) -> Result<(), FastEnhancerError> {
        FastEnhancer::finish(self, output)
    }

    fn reset(&mut self) {
        FastEnhancer::reset(self)
    }
}

fn result<'a>(
    outputs: &'a ort::session::SessionOutputs<'_>,
    name: &str,
    len: usize,
) -> Result<&'a [f32], FastEnhancerError> {
    let (_, values) = outputs
        .get(name)
        .ok_or_else(|| FastEnhancerError::new(format!("missing ONNX output: {name}")))?
        .try_extract_tensor::<f32>()?;
    if values.len() != len || values.iter().any(|value| !value.is_finite()) {
        return Err(FastEnhancerError::new(format!(
            "invalid ONNX output: {name}"
        )));
    }
    Ok(values)
}
