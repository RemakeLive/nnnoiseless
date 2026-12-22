use crate::{
    devices::{Feedback, Stop},
    dsp::MODELS,
    graph,
    lang::{self, tr},
};
use anyhow::Result;
use cpal::{traits::HostTrait, Device};
use fltk::{
    app,
    button::{CheckButton, ToggleButton},
    enums::{CallbackTrigger, Color},
    frame::Frame,
    group::{Group, Tabs},
    input::Input,
    menu::Choice,
    misc::Progress,
    prelude::*,
    window::Window,
};
use std::{
    path::PathBuf,
    sync::{atomic::Ordering, Arc},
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

#[derive(Default)]
struct Slot {
    enabled: bool,
    sink: bool,
    name: String,
    monitor: String,
}

#[derive(Default)]
struct Config {
    input: String,
    model: String,
    english: bool,
    slots: [Slot; 6],
}
impl Config {
    fn load() -> Self {
        let mut this = Self::default();
        let Some(path) = config_path() else {
            return this;
        };
        let Ok(text) = std::fs::read_to_string(path) else {
            return this;
        };
        for line in text.lines() {
            let Some((key, value)) = line.split_once('=') else {
                continue;
            };
            match key {
                "input" => this.input = value.to_string(),
                "model" => this.model = value.to_string(),
                "language" => this.english = value == "en",
                _ => {
                    let Some((number, field)) =
                        key.strip_prefix("dev").and_then(|s| s.split_once('.'))
                    else {
                        continue;
                    };
                    let Ok(n @ 1..=6) = number.parse::<usize>() else {
                        continue;
                    };
                    let slot = &mut this.slots[n - 1];
                    match field {
                        "enabled" => slot.enabled = value == "1",
                        "kind" => slot.sink = value == "sink",
                        "name" => slot.name = value.to_string(),
                        "monitor" => slot.monitor = value.to_string(),
                        _ => (),
                    }
                }
            }
        }
        this
    }
    fn save(&self) {
        let Some(path) = config_path() else { return };
        let mut text = format!(
            "input={}\nmodel={}\nlanguage={}\n",
            self.input,
            self.model,
            if self.english { "en" } else { "es" }
        );
        for (i, slot) in self.slots.iter().enumerate() {
            let n = i + 1;
            text.push_str(&format!(
                "dev{n}.enabled={}\ndev{n}.kind={}\ndev{n}.name={}\ndev{n}.monitor={}\n",
                slot.enabled as u8,
                if slot.sink { "sink" } else { "mic" },
                slot.name,
                slot.monitor
            ));
        }
        if let Some(dir) = path.parent() {
            let _ = std::fs::create_dir_all(dir);
        }
        let _ = std::fs::write(path, text);
    }
    fn devices(&self, names: &[String], outputs: &[Device]) -> Vec<graph::VirtualDevice> {
        let mut devices = Vec::new();
        for (i, slot) in self.slots.iter().enumerate() {
            if !slot.enabled {
                continue;
            }
            let name = if slot.name.trim().is_empty() {
                format!("{} {}", tr(if slot.sink { "sink" } else { "mic" }), i + 1)
            } else {
                slot.name.clone()
            };
            let kind = if slot.sink {
                let monitor = names
                    .iter()
                    .position(|n| n == &slot.monitor)
                    .map(|i| outputs[i].clone());
                graph::Kind::Sink(monitor)
            } else {
                graph::Kind::Mic
            };
            devices.push(graph::VirtualDevice {
                slot: i + 1,
                name,
                kind,
            });
        }
        devices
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

fn selector(
    x: i32,
    y: i32,
    w: i32,
    label: &'static str,
    first: &str,
    names: &[String],
    saved: &str,
) -> Choice {
    let mut choice = Choice::new(x, y, w, 30, label);
    choice.add_choice(first);
    for name in names {
        choice.add_choice(&format!(" {name}"));
    }
    choice.set_value(
        names
            .iter()
            .position(|n| n == saved)
            .map_or(0, |i| i as i32 + 1),
    );
    choice
}

fn selected(choice: &Choice, names: &[String]) -> String {
    names
        .get((choice.value() - 1) as usize)
        .cloned()
        .unwrap_or_default()
}

struct Row {
    enabled: CheckButton,
    name: Input,
    kind: Choice,
    monitor: Choice,
}
impl Row {
    fn slot(&mut self, names: &[String]) -> Slot {
        let sink = self.kind.value() == 1;
        if sink != self.monitor.active() {
            if sink {
                self.monitor.activate();
            } else {
                self.monitor.deactivate();
            }
        }
        Slot {
            enabled: self.enabled.value(),
            name: self.name.value().replace(['\r', '\n'], " "),
            sink,
            monitor: selected(&self.monitor, names),
        }
    }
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
            Err(_) => eprintln!("{}", tr("panic")),
        }
    }
}

pub fn run() -> Result<()> {
    let _app = app::App::default().with_scheme(app::Scheme::Gleam);
    let host = cpal::default_host();
    let inputs: Vec<_> = host.input_devices().into_iter().flatten().collect();
    let outputs: Vec<_> = host.output_devices()?.collect();
    let input_names = display_names(&inputs);
    let output_names = display_names(&outputs);
    let mut config = Config::load();
    lang::init(config.english);
    let mut window = Window::new(200, 200, 720, 374, tr("title"));
    let tabs = Tabs::new(12, 12, 696, 350, "");
    let general = Group::new(12, 44, 696, 318, tr("general"));
    let (changed, edits) = app::channel::<()>();
    let mut input = selector(
        220,
        102,
        340,
        tr("mic"),
        tr("default"),
        &input_names,
        &config.input,
    );
    let mut model = selector(220, 154, 340, tr("model"), &MODELS.join("|"), &[], "");
    if let Some(i) = MODELS.iter().position(|&m| m == config.model) {
        model.set_value(i as i32);
    }
    input.emit(changed, ());
    model.emit(changed, ());
    let mut toggle = ToggleButton::new(220, 214, 340, 36, tr("start"));
    toggle.set_selection_color(Color::from_rgb(60, 160, 90));
    let mut meter = Progress::new(220, 266, 340, 12, "");
    meter.set_minimum(0.);
    meter.set_maximum(1.);
    meter.set_color(Color::from_rgb(230, 230, 230));
    meter.set_selection_color(Color::from_rgb(60, 160, 90));
    general.end();

    let devices = Group::new(12, 44, 696, 318, tr("devices"));
    Frame::new(24, 54, 68, 26, tr("enabled"));
    Frame::new(100, 54, 204, 26, tr("name"));
    Frame::new(314, 54, 138, 26, tr("kind"));
    Frame::new(462, 54, 230, 26, tr("monitor"));
    let mut rows: [Row; 6] = std::array::from_fn(|i| {
        let slot = &config.slots[i];
        let y = 84 + 40 * i as i32;
        let mut enabled = CheckButton::new(36, y, 56, 30, "");
        enabled.set_label(&(i + 1).to_string());
        enabled.set_value(slot.enabled);
        let mut name = Input::new(100, y, 204, 30, "");
        name.set_value(&slot.name);
        let mut kind = Choice::new(314, y, 138, 30, "");
        kind.add_choice(tr("mic"));
        kind.add_choice(tr("sink"));
        kind.set_value(slot.sink as i32);
        let mut monitor = selector(462, y, 230, "", tr("off"), &output_names, &slot.monitor);
        if !slot.sink {
            monitor.deactivate();
        }
        enabled.emit(changed, ());
        name.set_trigger(CallbackTrigger::Changed);
        name.emit(changed, ());
        kind.emit(changed, ());
        monitor.emit(changed, ());
        Row {
            enabled,
            name,
            kind,
            monitor,
        }
    });
    Frame::new(24, 322, 668, 28, tr("apply"));
    devices.end();

    let settings = Group::new(12, 44, 696, 318, tr("settings"));
    let mut language = selector(220, 142, 340, tr("language"), tr("languages"), &[], "");
    language.set_value(config.english as i32);
    language.emit(changed, ());
    Frame::new(24, 186, 668, 30, tr("restart"));
    settings.end();
    tabs.end();
    window.end();
    window.size_range(720, 374, 720, 374);

    let show = MenuItem::new(tr("show"), true, None);
    let power = MenuItem::new(tr("power"), true, None);
    let quit = MenuItem::new(tr("quit"), true, None);
    let menu = Menu::new();
    menu.append(&show)?;
    menu.append(&power)?;
    menu.append(&quit)?;
    let tray = TrayIconBuilder::new()
        .with_tooltip(tr("title"))
        .with_icon(icon(false)?)
        .with_menu(Box::new(menu))
        .build();
    if let Err(e) = &tray {
        eprintln!("{}: {e}", tr("tray"));
    }
    window.set_callback(|w| w.hide());
    window.show();
    let mut worker: Option<Worker> = None;
    let mut feedback: Option<Arc<Feedback>> = None;
    let mut previous = None;
    let mut smoothed = 0f32;
    loop {
        app::wait_for(0.05)?;
        let selection = (input.value(), model.value());
        if edits.recv().is_some() {
            config.input = selected(&input, &input_names);
            config.model = MODELS[selection.1 as usize].to_string();
            config.english = language.value() == 1;
            config.slots = std::array::from_fn(|i| rows[i].slot(&output_names));
            config.save();
        }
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
        if worker.is_some() && (!toggle.value() || previous != Some(selection)) {
            drop(worker.take());
            feedback = None;
            toggle.set_label(tr("start"));
            if let Ok(tray) = &tray {
                let _ = tray.set_icon(Some(icon(false)?));
            }
        }
        if toggle.value() && worker.is_none() {
            let (i, m) = selection;
            let source = if !config.slots.iter().any(|s| s.enabled && !s.sink) {
                None
            } else if i == 0 {
                host.default_input_device()
            } else {
                inputs.get((i - 1) as usize).cloned()
            };
            let devices = config.devices(&output_names, &outputs);
            let model_name = MODELS[m as usize];
            let stop = Stop::default();
            let flag = stop.clone();
            let fb = Arc::new(Feedback::default());
            let fb_thread = fb.clone();
            let fb_error = fb.clone();
            let thread = thread::spawn(move || {
                let result = graph::live(source, devices, model_name, flag, fb_thread);
                if let Err(e) = &result {
                    if let Ok(mut slot) = fb_error.error.lock() {
                        if slot.is_none() {
                            *slot = Some(format!("{}: {e:#}", tr("audio")));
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
            toggle.set_label(tr("stop"));
            if let Ok(tray) = &tray {
                let _ = tray.set_icon(Some(icon(true)?));
            }
        }
    }
    Ok(())
}
