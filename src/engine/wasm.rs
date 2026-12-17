//! JavaScript bindings for the optional i10 stream.
use super::Engine;
use wasm_bindgen::prelude::*;

/// A single i10 stream for normalized mono audio at 48 kHz.
#[wasm_bindgen]
pub struct I10Denoiser(Engine);

#[wasm_bindgen]
impl I10Denoiser {
    /// Load the pinned i10 ONNX model from a Uint8Array; the SHA-256 is verified.
    #[wasm_bindgen(constructor)]
    pub fn new(model: &[u8]) -> Result<Self, JsError> {
        Ok(Self(Engine::from_bytes_verified(model)?))
    }

    /// Accept any number of samples and return the aligned output available now.
    pub fn push(&mut self, input: &[f32]) -> Result<Vec<f32>, JsError> {
        let mut output = Vec::new();
        self.0.process(input, &mut output)?;
        Ok(output)
    }

    /// Drain the delayed tail once, preserving the input duration.
    pub fn finish(&mut self) -> Result<Vec<f32>, JsError> {
        let mut output = Vec::new();
        self.0.finish(&mut output)?;
        Ok(output)
    }

    /// Start another stream with the same weights and empty caches.
    pub fn reset(&mut self) {
        self.0.reset();
    }
}
