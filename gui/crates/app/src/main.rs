//! Desktop GUI for nnnoiseless. This file is the only place that picks concrete adapters.
//!
//! `cargo run --release -- [input.wav]`

mod shell;
mod view;

use gui_core::Ports;
use gui_engine::{find_onnx_runtime, CpalHost, Models, PulseCables, WavStore};
use shell::Shell;
use std::sync::Arc;

fn main() -> iced::Result {
    find_onnx_runtime();
    let boot = || {
        let ports = Ports {
            denoiser: Arc::new(Models::discover()),
            store: Arc::new(WavStore),
            host: Arc::new(CpalHost),
            cables: Arc::new(PulseCables),
        };
        Shell::boot(ports, std::env::args_os().nth(1).map(Into::into))
    };
    iced::application(boot, Shell::update, Shell::view)
        .title("nnnoiseless")
        .subscription(Shell::subscription)
        .theme(|_: &Shell| gui_widgets::theme())
        .antialiasing(true)
        .window(iced::window::Settings {
            size: gui_tokens::size::WINDOW.into(),
            min_size: Some((1240.0, 780.0).into()),
            ..Default::default()
        })
        .run()
}
