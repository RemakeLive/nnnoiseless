//! Adapters that connect `gui-core` to `nnnoiseless` and to WAV files.

mod rnnoise;
mod wav;

pub use rnnoise::Rnnoise;
pub use wav::WavStore;
