use crate::{Audio, Settings};
use std::{ops::ControlFlow, path::Path};

/// Receives progress in `0.0..=1.0`. [`ControlFlow::Break`] asks the job to stop.
pub type Progress<'a> = &'a mut dyn FnMut(f32) -> ControlFlow<()>;

#[derive(Clone, Debug, PartialEq)]
pub enum Error {
    Cancelled,
    Invalid(String),
    Io(String),
}

impl std::fmt::Display for Error {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        match self {
            Self::Cancelled => f.write_str("cancelled"),
            Self::Invalid(m) | Self::Io(m) => f.write_str(m),
        }
    }
}

impl std::error::Error for Error {}

/// A denoising engine.
///
/// Input and output are normalized; an engine that works on another scale or
/// sample rate converts internally and reports the rate it produced in the result.
/// Input and output gain are applied by the caller.
pub trait Denoiser: Send + Sync {
    fn name(&self) -> &str;

    /// Returns [`Error::Cancelled`] if `progress` breaks.
    fn denoise(
        &self,
        audio: &Audio,
        settings: &Settings,
        progress: Progress<'_>,
    ) -> Result<Audio, Error>;
}

/// Reads and writes audio files.
pub trait AudioStore: Send + Sync {
    fn load(&self, path: &Path) -> Result<Audio, Error>;
    fn save(&self, path: &Path, audio: &Audio) -> Result<(), Error>;
}
