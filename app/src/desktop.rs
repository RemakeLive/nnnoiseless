use crate::{devices::Stop, dsp::MODELS, graph};
use anyhow::{Context, Result};
use cpal::{traits::HostTrait, Device};
use fltk::{app, button::ToggleButton, enums::Color, menu::Choice, prelude::*, window::Window};
use std::{
    sync::atomic::Ordering,
    thread::{self, JoinHandle},
};
use tray_icon::{
    menu::{Menu, MenuEvent, MenuItem},
    Icon, TrayIconBuilder,
};

fn icon() -> Result<Icon> {
    let mut rgba = Vec::new();
    for y in 0i32..32 {
        for x in 0i32..32 {
            let dx = (x - 16).abs();
            let dy = y - 16;
            let inside = dx * dx + dy * dy <= 240;
            let bar = dx <= 1
                || (4..=6).contains(&dx) && dy.abs() <= 6
                || (9..=10).contains(&dx) && dy.abs() <= 3;
            rgba.extend(if !inside {
                [0, 0, 0, 0]
            } else if bar && dy.abs() <= 10 {
                [255, 255, 255, 255]
            } else {
                [14, 105, 105, 255]
            });
        }
    }
    Ok(Icon::from_rgba(rgba, 32, 32)?)
}

fn selector(y: i32, label: &'static str, first: &str, devices: &[Device]) -> Choice {
    let mut choice = Choice::new(108, y, 276, 30, label);
    choice.add_choice(first);
    let mut seen = std::collections::HashMap::new();
    for d in devices {
        // Avoid FLTK menu path, shortcut and mnemonic syntax in ALSA names.
        let name = d.to_string().replace(['/', '|', '&', '\t', '@', '\\'], " ");
        // ALSA exposes direct and conversion variants of one device under the
        // same visible name; suffix repeats so menu indices stay aligned.
        let count = seen.entry(name.clone()).or_insert(0usize);
        *count += 1;
        let name = if *count > 1 {
            format!("{name} ({count})")
        } else {
            name
        };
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
    let mut window = Window::new(200, 200, 402, 204, "Denoised Microphone");
    let input = selector(18, "Micrófono", "Predeterminado del sistema", &inputs);
    let output = selector(62, "Escuchar en", "Apagado", &outputs);
    let model = selector(106, "Modelo IA", &MODELS.join("|"), &[]);
    let mut toggle = ToggleButton::new(108, 152, 276, 34, "Start");
    toggle.set_selection_color(Color::from_rgb(60, 160, 90));
    window.end();
    window.size_range(402, 204, 402, 204);
    let show = MenuItem::new("Show", true, None);
    let quit = MenuItem::new("Quit", true, None);
    let menu = Menu::new();
    menu.append(&show)?;
    menu.append(&quit)?;
    let tray = TrayIconBuilder::new()
        .with_tooltip("Denoised Microphone")
        .with_icon(icon()?)
        .with_menu(Box::new(menu))
        .build();
    if let Err(e) = &tray {
        eprintln!("tray unavailable: {e}");
    }
    window.set_callback(|w| w.hide());
    window.show();
    let mut worker: Option<Worker> = None;
    let mut previous = None;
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
        }
        if worker
            .as_ref()
            .is_some_and(|w| w.thread.as_ref().unwrap().is_finished())
        {
            toggle.set_value(false);
        }
        let selection = (input.value(), output.value(), model.value());
        if worker.is_some() && (!toggle.value() || previous != Some(selection)) {
            drop(worker.take());
            toggle.set_label("Start");
        }
        if toggle.value() && worker.is_none() {
            let (i, o, m) = selection;
            let source = if i == 0 {
                host.default_input_device()
            } else {
                inputs.get((i - 1) as usize).cloned()
            };
            let monitor = outputs.get((o - 1) as usize).cloned();
            let model = MODELS[m as usize];
            let stop = Stop::default();
            let flag = stop.clone();
            let thread = thread::spawn(move || {
                graph::live(
                    source.context("no default microphone")?,
                    monitor,
                    model,
                    flag,
                )
            });
            worker = Some(Worker {
                stop,
                thread: Some(thread),
            });
            previous = Some(selection);
            toggle.set_label("Stop");
        }
    }
    Ok(())
}
