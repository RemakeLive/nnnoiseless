//! Dependency-free inference for the FastEnhancer Students v1.5 duo architecture.
//!
//! The plan targets the published large export (ONNX IR 10, opset 20, 230 nodes).
//! Its 1024-point STFT feeds a 96-channel encoder, four 72-wide GRU blocks
//! with four attention heads each, and a complex-mask decoder. Only large has
//! reference coverage. The loader checks the serialized plan and tensor shapes,
//! not the identity of the floating-point weights. Supply a trusted model.
//!
//! Other exports need their node signature, initializer names and layouts checked.
//! Different architectures require adapting the STFT, hop, channels, recurrent
//! and attention dimensions, SIMD row widths and cache layout in the plan,
//! then verifying raw audio and final caches against a new reference.
//!
//! [`Engine`] buffers arbitrary chunks like the optional FastEnhancer backend.
//! [`FrameEngine`] exposes raw hops and state. Both expect normalized mono PCM.

mod graph;
mod kernels;
#[cfg(all(feature = "wasm", target_arch = "wasm32"))]
mod wasm;

pub use graph::{FrameEngine, State};
use std::{io, path::Path};

/// Native sample rate in Hz.
pub const SAMPLE_RATE: u32 = 48_000;
/// Number of new samples consumed and emitted per raw inference call.
pub const HOP: usize = 320;
/// Number of leading raw samples discarded to align output to input.
pub const DELAY_SAMPLES: usize = 704;

enum Status {
    Running,
    Finished,
    Failed,
}

/// One causal 48 kHz stream with delay compensation and exact-duration draining.
///
/// Feed normalized mono PCM (nominally -1 to 1) using [`Self::process`], then
/// call [`Self::finish`]. Output is appended without clipping. The third
/// complete hop produces the first 256 aligned samples.
pub struct Engine {
    model: FrameEngine,
    frame: [f32; HOP],
    pending: usize,
    remaining: usize,
    skip: usize,
    status: Status,
}

impl Engine {
    /// Load a trusted large ONNX file and start a fresh stream.
    pub fn from_path(path: impl AsRef<Path>) -> io::Result<Self> {
        Self::from_bytes(&std::fs::read(path)?)
    }

    /// Load a trusted large ONNX export from memory and start a fresh stream.
    pub fn from_bytes(bytes: &[u8]) -> io::Result<Self> {
        Ok(Self {
            model: FrameEngine::from_bytes(bytes)?,
            frame: [0.; HOP],
            pending: 0,
            remaining: 0,
            skip: DELAY_SAMPLES,
            status: Status::Running,
        })
    }

    /// Discard buffered audio and clear all caches without reloading the model.
    pub fn reset(&mut self) {
        self.model.state.reset();
        self.pending = 0;
        self.remaining = 0;
        self.skip = DELAY_SAMPLES;
        self.status = Status::Running;
    }

    /// Append available aligned samples from a chunk of any length.
    ///
    /// Non-finite input is rejected before processing the chunk. After an
    /// inference error, earlier hops may have appended output. Reset before reuse.
    pub fn process(&mut self, mut input: &[f32], output: &mut Vec<f32>) -> io::Result<()> {
        if !matches!(self.status, Status::Running) {
            return Err(io::Error::other(
                "reset the large stream before processing again",
            ));
        }
        if input.iter().any(|x| !x.is_finite()) {
            return Err(io::Error::new(
                io::ErrorKind::InvalidInput,
                "non-finite large input",
            ));
        }
        while !input.is_empty() {
            let take = input.len().min(HOP - self.pending);
            self.frame[self.pending..self.pending + take].copy_from_slice(&input[..take]);
            self.pending += take;
            self.remaining += take;
            input = &input[take..];
            if self.pending == HOP {
                self.emit(output)?;
            }
        }
        Ok(())
    }

    /// Zero-pad and drain exactly the outstanding samples. Repeated calls are
    /// harmless. Call [`Self::reset`] before starting another stream.
    pub fn finish(&mut self, output: &mut Vec<f32>) -> io::Result<()> {
        if matches!(self.status, Status::Failed) {
            return Err(io::Error::other("reset the failed large stream"));
        }
        while self.remaining > 0 {
            self.frame[self.pending..].fill(0.);
            self.emit(output)?;
        }
        self.status = Status::Finished;
        Ok(())
    }

    fn emit(&mut self, output: &mut Vec<f32>) -> io::Result<()> {
        let mut wav = [0.; HOP];
        self.model.process_frame(&self.frame, &mut wav);
        if wav
            .iter()
            .chain(self.model.state.caches().into_iter().flatten())
            .any(|x| !x.is_finite())
        {
            self.status = Status::Failed;
            return Err(io::Error::new(
                io::ErrorKind::InvalidData,
                "non-finite large output",
            ));
        }
        let skip = self.skip.min(HOP);
        self.skip -= skip;
        let count = (HOP - skip).min(self.remaining);
        output.extend_from_slice(&wav[skip..skip + count]);
        self.remaining -= count;
        self.pending = 0;
        Ok(())
    }
}

/// SHA-256 of the published large export this plan was verified against.
pub const LARGE_SHA256: &str = "1eefebfee4f1f2ce1c8227649d2f4b2873e61323b7c03128cf44762cad828000";

impl Engine {
    /// Load a large export pinned to the published SHA-256 digest.
    ///
    /// The plan is fixed to one graph, so a corrupted or substituted model is
    /// not a trusted-model problem but a bug in the supply chain; reject it
    /// before allocating any inference state.
    pub fn from_bytes_verified(bytes: &[u8]) -> io::Result<Self> {
        use sha2::{Digest, Sha256};
        let digest = format!("{:x}", Sha256::digest(bytes));
        if digest != LARGE_SHA256 {
            return Err(io::Error::new(
                io::ErrorKind::InvalidData,
                format!("SHA-256 mismatch: the large export pins {LARGE_SHA256}, got {digest}"),
            ));
        }
        Self::from_bytes(bytes)
    }

    /// Load a pinned large export from a file.
    pub fn from_path_verified(path: impl AsRef<Path>) -> io::Result<Self> {
        Self::from_bytes_verified(&std::fs::read(path)?)
    }
}

impl crate::Stream for Engine {
    type Error = io::Error;

    fn sample_rate(&self) -> usize {
        SAMPLE_RATE as usize
    }

    fn latency_samples(&self) -> usize {
        DELAY_SAMPLES
    }

    fn process(&mut self, input: &[f32], output: &mut Vec<f32>) -> io::Result<()> {
        Engine::process(self, input, output)
    }

    fn finish(&mut self, output: &mut Vec<f32>) -> io::Result<()> {
        Engine::finish(self, output)
    }

    fn reset(&mut self) {
        Engine::reset(self)
    }
}
