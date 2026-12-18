use wasm_bindgen::prelude::*;

/// Streaming Hush denoiser for normalized 16 kHz mono audio.
///
/// Construct it with [`HushDenoiser::from_model_bytes`]. The model bundle is
/// the `advanced_dfnet16k_model_best_onnx.tar.gz` artifact from Hush and must
/// be supplied by the caller so it does not get silently embedded in every
/// WebAssembly build.
#[wasm_bindgen]
pub struct HushDenoiser {
    state: crate::HushDenoiser,
    pending: Vec<f32>,
    ready: Vec<f32>,
    frame_in: Vec<f32>,
    frame_out: Vec<f32>,
    lsnr_db: f32,
    warmup: usize,
    received_samples: usize,
    input_energy: f32,
}

#[wasm_bindgen]
impl HushDenoiser {
    /// Builds a Hush denoiser from an ONNX model bundle held in memory.
    #[wasm_bindgen(js_name = fromModelBytes)]
    pub fn from_model_bytes(
        model_bytes: &[u8],
        attenuation_limit_db: f32,
    ) -> Result<HushDenoiser, JsValue> {
        let model = crate::HushModel::from_bytes(model_bytes).map_err(js_error)?;
        let attenuation = if attenuation_limit_db > 0.0 {
            attenuation_limit_db
        } else {
            100.0
        };
        let state = model
            .denoiser_with_attenuation_db(attenuation)
            .map_err(js_error)?;
        let frame_size = state.frame_size();
        let warmup = crate::HUSH_SYNTHESIS_DELAY_SAMPLES.div_ceil(frame_size);
        Ok(HushDenoiser {
            state,
            pending: Vec::with_capacity(frame_size * 2),
            ready: Vec::with_capacity(frame_size * 4),
            frame_in: vec![0.0; frame_size],
            frame_out: vec![0.0; frame_size],
            lsnr_db: -15.0,
            warmup,
            received_samples: 0,
            input_energy: 0.0,
        })
    }

    /// Hush's sample rate, 16 kHz.
    #[wasm_bindgen(getter, js_name = sampleRate)]
    pub fn sample_rate(&self) -> usize {
        self.state.sample_rate()
    }

    /// Hush's streaming frame size, 160 samples.
    #[wasm_bindgen(getter, js_name = frameSize)]
    pub fn frame_size(&self) -> usize {
        self.state.frame_size()
    }

    /// Hush's documented algorithmic delay in samples.
    ///
    /// The streaming adapter aligns frames using Hush's shorter synthesis
    /// delay; this getter intentionally reports the model-level latency.
    #[wasm_bindgen(getter, js_name = latencySamples)]
    pub fn latency_samples(&self) -> usize {
        self.state.latency_samples()
    }

    /// Local-SNR estimate in decibels from the most recently emitted frame.
    #[wasm_bindgen(getter, js_name = lsnrDb)]
    pub fn lsnr_db(&self) -> f32 {
        self.lsnr_db
    }

    fn process_frame(&mut self) -> Result<(), JsValue> {
        self.lsnr_db = self
            .state
            .process_frame(&mut self.frame_out, &self.frame_in)
            .map_err(js_error)?;
        if self.warmup > 0 {
            self.warmup -= 1;
        } else {
            self.ready.extend_from_slice(&self.frame_out);
        }
        Ok(())
    }

    /// Feeds normalized samples in and returns whatever output is ready.
    pub fn push(&mut self, input: &[f32]) -> Result<Vec<f32>, JsValue> {
        self.received_samples = self.received_samples.saturating_add(input.len());
        let chunk_energy: f32 = input.iter().map(|sample| sample * sample).sum();
        if chunk_energy.is_finite() {
            self.input_energy = (self.input_energy + chunk_energy).min(f32::MAX / 2.0);
        }
        self.pending.extend_from_slice(input);
        let frame_size = self.frame_size();
        while self.pending.len() >= frame_size {
            self.frame_in.copy_from_slice(&self.pending[..frame_size]);
            self.pending.drain(..frame_size);
            self.process_frame()?;
        }

        let take = self.ready.len().min(input.len());
        Ok(self.ready.drain(..take).collect())
    }

    /// Finishes the current finite stream and returns all remaining output.
    ///
    /// A partial input frame is padded with zeroes, then one synthesis-delay
    /// frame is processed to release the final real audio. Samples belonging
    /// only to the padding are omitted. The denoiser is reset before this
    /// method returns, so the next call to [`Self::push`] starts a new stream.
    /// Calling `finish()` with no input returns an empty array after resetting
    /// the session.
    pub fn finish(&mut self) -> Result<Vec<f32>, JsValue> {
        let frame_size = self.frame_size();
        let pending_len = self.pending.len();
        if self.received_samples == 0 {
            self.reset()?;
            return Ok(Vec::new());
        }

        if pending_len > 0 {
            self.frame_in[..pending_len].copy_from_slice(&self.pending);
            self.frame_in[pending_len..].fill(0.0);
            self.pending.clear();
            self.process_frame()?;
        }

        let flush_level = if self.input_energy >= 1e-7 * self.received_samples as f32 {
            0.0004
        } else {
            0.0
        };
        self.frame_in.fill(flush_level);
        for _ in 0..crate::HUSH_SYNTHESIS_DELAY_SAMPLES.div_ceil(frame_size) {
            self.process_frame()?;
        }

        let final_frame_len = if pending_len > 0 {
            pending_len
        } else {
            frame_size
        };
        let padding_len = frame_size - final_frame_len;
        if padding_len > 0 {
            let ready_len = self.ready.len();
            if ready_len < padding_len {
                return Err(JsValue::from_str(
                    "Hush finish produced fewer samples than the padded frame",
                ));
            }
            self.ready.truncate(ready_len - padding_len);
        }

        let output = std::mem::take(&mut self.ready);
        self.reset()?;
        Ok(output)
    }

    /// Changes the maximum attenuation and resets the stream's processing history.
    #[wasm_bindgen(js_name = setAttenuationLimitDb)]
    pub fn set_attenuation_limit_db(&mut self, db: f32) -> Result<(), JsValue> {
        let attenuation = if db > 0.0 { db } else { 100.0 };
        self.state
            .set_attenuation_limit_db(attenuation)
            .map_err(js_error)?;
        self.reset()
    }

    /// Forgets all Hush recurrent, spectral, and overlap-add history.
    pub fn reset(&mut self) -> Result<(), JsValue> {
        self.state.reset().map_err(js_error)?;
        self.pending.clear();
        self.ready.clear();
        self.lsnr_db = -15.0;
        self.warmup = crate::HUSH_SYNTHESIS_DELAY_SAMPLES.div_ceil(self.frame_size());
        self.received_samples = 0;
        self.input_energy = 0.0;
        Ok(())
    }
}

/// Denoises a complete normalized audio buffer with Hush.
///
/// The model always runs at 16 kHz. Other input rates are resampled to 16 kHz
/// and the result is resampled back to the original rate. The returned buffer
/// has the same length as `samples`.
#[wasm_bindgen(js_name = denoiseHushBuffer)]
pub fn denoise_hush_buffer(
    samples: &[f32],
    sample_rate: f32,
    attenuation_limit_db: f32,
    model_bytes: &[u8],
) -> Result<Vec<f32>, JsValue> {
    crate::denoise_hush_buffer(samples, sample_rate, attenuation_limit_db, model_bytes)
        .map_err(js_error)
}

fn js_error(error: crate::HushError) -> JsValue {
    JsValue::from_str(&error.to_string())
}
