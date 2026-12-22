use crate::{
    devices::{Feedback, Stop},
    dsp::MODELS,
    graph,
};
use anyhow::{Context, Result};
use cpal::{traits::HostTrait, Device};
use fltk::{
    app, button::ToggleButton, enums::Color, menu::Choice, misc::Progress, prelude::*,
    window::Window,
};
use std::{
    path::PathBuf,
    sync::{
        atomic::Ordering,
        Arc,
    },
    thread::{self, JoinHandle},
};
use tray_icon::{
    menu::{Menu, MenuEvent, MenuItem},
    Icon, TrayIconBuilder,
};

fn icon(active: bool) -> Result<Icon> {
    let mut rgba = Vec::new();
    for y in 0i32..32 {
        for x in 0i32..32 {
            let dx = (x - 16).abs();
            let dy = y - 16;
            let inside = dx * dx + dy * dy <= 240;
            let bar = dx <= 1
                || (4..=6).contains(&dx) && dy.abs() <= 6
                || (9..=10).contains(&dx) && dy.abs() <= 3;
            let body = if active {
                [40, 150, 80, 255]
            } else {
                [110, 110, 110, 255]
            };
            rgba.extend(if !inside {
                [0, 0, 0, 0]
            } else if bar && dy.abs() <= 10 {
                [255, 255, 255, 255]
            } else {
                body
            });
        }
    }
    Ok(Icon::from_rgba(rgba, 32, 32)?)
}

fn config_path() -> Option<PathBuf> {
    let base = std::env::var_os("XDG_CONFIG_HOME")
        .map(PathBuf::from)
        .or_else(|| std::env::var_os("HOME").map(|h| PathBuf::from(h).join(".config")))?;
    Some(base.join("denoise-tray.conf"))
}

struct Config {
    input: Option<String>,
    output: Option<String>,
    model: Option<String>,
}
impl Config {
    fn load() -> Self {
        let mut this = Self {
            input: None,
            output: None,
            model: None,
        };
        let Some(path) = config_path() else { return this };
        let Ok(text) = std::fs::read_to_string(path) else {
            return this;
        };
        for line in text.lines() {
            let Some((key, value)) = line.split_once('=') else {
                continue;
            };
            match key {
                "input" => this.input = Some(value.to_string()),
                "output" => this.output = Some(value.to_string()),
                "model" => this.model = Some(value.to_string()),
                _ => (),
            }
        }
        this
    }
    fn save(&self) {
        let Some(path) = config_path() else { return };
        let text = format!(
            "input={}\noutput={}\nmodel={}\n",
            self.input.as_deref().unwrap_or(""),
            self.output.as_deref().unwrap_or(""),
            self.model.as_deref().unwrap_or("")
        );
        let _ = std::fs::write(path, text);
    }
}

// Visible names after the same sanitizing and repeat suffixing the menu shows,
// so a saved selection matches a stable string instead of a fragile index.
fn display_names(devices: &[Device]) -> Vec<String> {
    let mut seen = std::collections::HashMap::new();
    let mut names = Vec::new();
    for d in devices {
        let name = d.to_string().replace(['/', '|', '&', '\t', '@', '\\'], " ");
        let count = seen.entry(name.clone()).or_insert(0usize);
        *count += 1;
        names.push(if *count > 1 {
            format!("{name} ({count})")
        } else {
            name
        });
    }
    names
}

fn selector(y: i32, label: &'static str, first: &str, names: &[String]) -> Choice {
    let mut choice = Choice::new(108, y, 276, 30, label);
    choice.add_choice(first);
    for name in names {
        choice.add_choice(&format!(" {name}"));
    }
    choice.set_value(0);
    choice
}

struct Worker {
    stop: Stop,
    thread: Option<JoinHandle<Result<()>>>,
}
impl Drop for Worker {
    fn drop(&mut self) {
        self.stop.store(true, Ordering::Release);
        match self.thread.take().unwrap().join() {
            Ok(Ok(())) => (),
            Ok(Err(e)) => eprintln!("denoise-tray: {e:#}"),
            Err(_) => eprintln!("audio thread panicked"),
        }
    }
}

pub fn run() -> Result<()> {
    let _app = app::App::default().with_scheme(app::Scheme::Gleam);
    let host = cpal::default_host();
    let inputs: Vec<_> = host.input_devices()?.collect();
    let outputs: Vec<_> = host.output_devices()?.collect();
    let input_names = display_names(&inputs);
    let output_names = display_names(&outputs);
    let mut window = Window::new(200, 200, 402, 226, "Denoised Microphone");
    let mut input = selector(18, "Micrófono", "Predeterminado del sistema", &input_names);
    let mut output = selector(62, "Escuchar en", "Apagado", &output_names);
    let mut model = selector(106, "Modelo IA", &MODELS.join("|"), &[]);
    let mut toggle = ToggleButton::new(108, 150, 276, 34, "Start");
    toggle.set_selection_color(Color::from_rgb(60, 160, 90));
    let mut meter = Progress::new(108, 192, 276, 12, "");
    meter.set_minimum(0.);
    meter.set_maximum(1.);
    meter.set_color(Color::from_rgb(230, 230, 230));
    meter.set_selection_color(Color::from_rgb(60, 160, 90));
    window.end();
    window.size_range(402, 226, 402, 226);

    // Restore the previous session's selection where the devices still exist.
    let config = Config::load();
    if let Some(name) = &config.input {
        if let Some(i) = input_names.iter().position(|n| n == name) {
            input.set_value(i as i32 + 1);
        }
    }
    if let Some(name) = &config.output {
        if let Some(i) = output_names.iter().position(|n| n == name) {
            output.set_value(i as i32 + 1);
        }
    }
    if let Some(name) = &config.model {
        if let Some(i) = MODELS.iter().position(|&m| m == name) {
            model.set_value(i as i32);
        }
    }

    let show = MenuItem::new("Show", true, None);
    let power = MenuItem::new("Start/Stop", true, None);
    let quit = MenuItem::new("Quit", true, None);
    let menu = Menu::new();
    menu.append(&show)?;
    menu.append(&power)?;
    menu.append(&quit)?;
    let tray = TrayIconBuilder::new()
        .with_tooltip("Denoised Microphone")
        .with_icon(icon(false)?)
        .with_menu(Box::new(menu))
        .build();
    if let Err(e) = &tray {
        eprintln!("tray unavailable: {e}");
    }
    window.set_callback(|w| w.hide());
    window.show();
    let mut worker: Option<Worker> = None;
    let mut feedback: Option<Arc<Feedback>> = None;
    let mut previous = None;
    let mut smoothed = 0f32;
    loop {
        app::wait_for(0.05)?;
        if !window.shown() && tray.is_err() {
            break;
        }
        if let Ok(event) = MenuEvent::receiver().try_recv() {
            if &event.id == quit.id() {
                break;
            }
            if &event.id == show.id() {
                window.show();
            }
            if &event.id == power.id() {
                toggle.set_value(!toggle.value());
            }
        }
        // Decaying peak meter: jump up instantly, fall back smoothly.
        let level = feedback.as_ref().map(|f| f.level()).unwrap_or(0.);
        smoothed = level.max(smoothed * 0.75);
        meter.set_value((smoothed * 2.5).min(1.) as f64);
        if worker
            .as_ref()
            .is_some_and(|w| w.thread.as_ref().unwrap().is_finished())
        {
            // A dead worker means the pipeline stopped on its own; surface
            // why instead of silently bouncing the button back.
            let message = feedback.as_ref().and_then(|f| f.take_error());
            toggle.set_value(false);
            if let Some(message) = message {
                fltk::dialog::alert(
                    window.x() + window.w() / 2,
                    window.y() + window.h() / 2,
                    &message,
                );
            }
        }
        let selection = (input.value(), output.value(), model.value());
        if worker.is_some() && (!toggle.value() || previous != Some(selection)) {
            drop(worker.take());
            feedback = None;
            toggle.set_label("Start");
            if let Ok(tray) = &tray {
                let _ = tray.set_icon(Some(icon(false)?));
            }
        }
        if toggle.value() && worker.is_none() {
            let (i, o, m) = selection;
            let source = if i == 0 {
                host.default_input_device()
            } else {
                inputs.get((i - 1) as usize).cloned()
            };
            let monitor = outputs.get((o - 1) as usize).cloned();
            let model_name = MODELS[m as usize];
            Config {
                input: (i > 0).then(|| input_names[(i - 1) as usize].clone()),
                output: (o > 0).then(|| output_names[(o - 1) as usize].clone()),
                model: Some(model_name.to_string()),
            }
            .save();
            let stop = Stop::default();
            let flag = stop.clone();
            let fb = Arc::new(Feedback::default());
            let fb_thread = fb.clone();
            let fb_error = fb.clone();
            let thread = thread::spawn(move || {
                let result = graph::live(
                    source.context("no hay micrófono predeterminado")?,
                    monitor,
                    model_name,
                    flag,
                    fb_thread,
                );
                if let Err(e) = &result {
                    if let Ok(mut slot) = fb_error.error.lock() {
                        if slot.is_none() {
                            *slot = Some(format!("{e:#}"));
                        }
                    }
                }
                result
            });
            worker = Some(Worker {
                stop,
                thread: Some(thread),
            });
            feedback = Some(fb);
            previous = Some(selection);
            toggle.set_label("Stop");
            if let Ok(tray) = &tray {
                let _ = tray.set_icon(Some(icon(true)?));
            }
        }
    }
    Ok(())
}
