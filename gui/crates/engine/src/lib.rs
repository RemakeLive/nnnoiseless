//! Adapters that connect `gui-core` to `nnnoiseless`, WAV files and the sound card.

#[cfg_attr(not(target_os = "linux"), path = "no_cables.rs")]
mod cables;
mod cpal_host;
mod models;
mod rnnoise;
mod stream;
mod wav;

pub use cables::PulseCables;
pub use cpal_host::CpalHost;
pub use models::{find_onnx_runtime, Models};
pub use wav::WavStore;
