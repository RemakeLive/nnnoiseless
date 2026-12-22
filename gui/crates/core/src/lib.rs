//! Application core: audio, settings, session state and the ports it needs.
//!
//! This crate has no dependencies. It never touches a GUI toolkit, a file or a
//! denoising library; adapters implement [`Denoiser`] and [`AudioStore`].

mod audio;
mod ports;
mod session;
mod settings;

pub use audio::{Audio, Overview, Track, OVERVIEW_COLUMNS};
pub use ports::{AudioStore, Denoiser, Error, Progress};
pub use session::{run, Busy, Effect, Event, JobEvent, JobId, Session, Task, View};
pub use settings::{ChannelLink, Param, Settings, Spec};
