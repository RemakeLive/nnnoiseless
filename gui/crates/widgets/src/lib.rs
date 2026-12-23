//! Reusable iced components for the design system in `gui/DESIGN.md`.
//!
//! Components take normalized numbers, text and messages. They know nothing
//! about audio files, denoising or application state.

mod button;
mod dock;
mod drag;
mod eq;
mod icon;
mod knob;
mod meter;
mod modal;
mod panel;
mod progress;
mod segmented;
mod select;
mod style;
mod text;
mod waveform;

pub use button::{pill_button, primary_button};
pub use dock::dock;
pub use eq::{EqBand, EqCurve};
pub use icon::{icon_button, Icon};
pub use knob::{knob_compact, knob_large, knob_small, Knob};
pub use meter::Meter;
pub use modal::modal;
pub use panel::{panel, section};
pub use progress::progress;
pub use segmented::{segmented, Segment};
pub use select::{select, select_locked};
pub use style::{color, theme};
pub use text::{field, label, meta, title, value_pill};
pub use waveform::{Marker, Waveform};
