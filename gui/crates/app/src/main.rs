//! Desktop GUI for nnnoiseless. This file is the only place that picks concrete adapters.
//!
//! `cargo run --release -- [input.wav]`

mod shell;
mod view;

use gui_engine::{Rnnoise, WavStore};
use shell::Shell;
use std::sync::Arc;

fn main() -> iced::Result {
    let boot = || {
        let input = std::env::args_os().nth(1).map(Into::into);
        Shell::boot(Arc::new(Rnnoise), Arc::new(WavStore), input)
    };
    iced::application(boot, Shell::update, Shell::view)
        .title("nnnoiseless")
        .theme(|_: &Shell| gui_widgets::theme())
        .window(iced::window::Settings {
            size: gui_tokens::size::WINDOW.into(),
            min_size: Some((1080.0, 760.0).into()),
            ..Default::default()
        })
        .run()
}
