//! Shows or changes the virtual cables without the application.
//!
//! `cargo run -p gui-engine --example cables -- [microphone|speaker on|off]`

use gui_core::{Cable, CableHost};
use gui_engine::PulseCables;

fn main() {
    let arguments: Vec<String> = std::env::args().skip(1).collect();
    let arguments: Vec<&str> = arguments.iter().map(String::as_str).collect();
    let cable = match arguments.first() {
        Some(&"microphone") => Cable::Microphone,
        _ => Cable::Speaker,
    };
    let result = match arguments[..] {
        [] => PulseCables.cables(),
        ["microphone" | "speaker", state @ ("on" | "off")] => {
            PulseCables.switch(cable, state == "on")
        }
        _ => return eprintln!("usage: cables [microphone|speaker on|off]"),
    };
    match result {
        Ok(cables) => {
            println!("{}", cables.server);
            println!("microphone: {}", cables.microphone.is_some());
            println!("speaker: {}", cables.speaker.is_some());
        }
        Err(error) => eprintln!("{error}"),
    }
}
