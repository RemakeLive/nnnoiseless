//! Lists the sound devices and models the application would offer.
//!
//! `cargo run -p gui-engine --example devices`

use gui_core::{Denoiser, LiveHost};
use gui_engine::{find_onnx_runtime, CpalHost, Models};

fn main() {
    find_onnx_runtime();
    match CpalHost.devices() {
        Ok(devices) => {
            println!("inputs:");
            devices
                .inputs
                .iter()
                .for_each(|d| println!("  {d} {:?}", d.id));
            println!("outputs:");
            devices
                .outputs
                .iter()
                .for_each(|d| println!("  {d} {:?}", d.id));
        }
        Err(error) => println!("{error}"),
    }
    println!("models:");
    for model in Models::discover().models() {
        println!("  {} {}", model.name, model.unavailable.unwrap_or_default());
    }
}
