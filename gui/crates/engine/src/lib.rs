//! Adapters that connect `gui-core` to `nnnoiseless`, WAV files and the sound card.

mod cpal_host;
mod models;
mod rnnoise;
mod stream;
mod wav;

pub use cpal_host::CpalHost;
pub use models::{find_onnx_runtime, Models};
pub use wav::WavStore;
