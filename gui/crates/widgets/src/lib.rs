//! Reusable iced components for the design system in `gui/DESIGN.md`.
//!
//! Components take normalized numbers, text and messages. They know nothing
//! about audio files, denoising or application state.

mod button;
mod dock;
mod drag;
mod icon;
mod knob;
mod meter;
mod panel;
mod progress;
mod segmented;
mod select;
mod style;
mod text;
mod waveform;

pub use button::{pill_button, primary_button};
pub use dock::dock;
pub use icon::{icon_button, Icon};
pub use knob::{knob_large, knob_small, Knob};
pub use meter::Meter;
pub use panel::panel;
pub use progress::progress;
pub use segmented::{segmented, Segment};
pub use select::select;
pub use style::{color, theme};
pub use text::{field, label, meta, title, value_pill};
pub use waveform::{Marker, Waveform};
