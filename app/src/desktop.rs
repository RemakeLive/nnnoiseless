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
    draw,
    enums::{CallbackTrigger, Color, FrameType},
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
    time::{Duration, Instant},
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

const DEFAULT_MONITOR: &str = "@default";
const ACTIVE: Color = Color::from_rgb(60, 160, 90);
const IDLE: Color = Color::from_rgb(128, 128, 128);

#[derive(Default)]
struct Slot {
    enabled: bool,
    sink: bool,
    name: String,
    monitor: String,
}

#[derive(Clone, Copy, Default, PartialEq)]
enum Theme {
    #[default]
    Light,
    Dark,
    System,
    Ocean,
    Forest,
    Solarized,
}

impl Theme {
    fn apply(self, defaults: [(u8, u8, u8); 3]) {
        app::set_scheme(match self {
            Self::System => app::Scheme::Gtk,
            _ => app::Scheme::Gleam,
        });
        // background2 can adjust the foreground for contrast.
        let [(r, g, b), (r2, g2, b2), (fr, fg, fb)] = match self {
            Self::Dark => [(43, 43, 43), (60, 60, 60), (240, 240, 240)],
            Self::Ocean => [(20, 35, 50), (34, 56, 78), (225, 238, 248)],
            Self::Forest => [(24, 38, 28), (38, 58, 42), (232, 244, 232)],
            Self::Solarized => [(253, 246, 227), (238, 232, 213), (80, 90, 100)],
            Self::Light | Self::System => defaults,
        };
        app::background(r, g, b);
        app::background2(r2, g2, b2);
        app::foreground(fr, fg, fb);
    }
}

#[derive(Default)]
struct Config {
    input: String,
    model: String,
    english: bool,
    theme: Theme,
    show_all_devices: bool,
    slots: [Slot; 6],
}
impl Config {
    fn load() -> Self {
        config_path().map_or_else(Self::default, |path| {
            Self::from_file(std::fs::read_to_string(path))
        })
    }

    fn from_file(contents: std::io::Result<String>) -> Self {
        let mut this = Self::default();
        let text = match contents {
            Ok(text) => text,
            Err(e) if e.kind() == std::io::ErrorKind::NotFound => {
                this.slots[0].enabled = true;
                this.slots[0].name = tr("title").to_owned();
                return this;
            }
            Err(_) => return this,
        };
        for line in text.lines() {
            let Some((key, value)) = line.split_once('=') else {
                continue;
            };
            match key {
                "input" => this.input = value.to_string(),
                "model" => this.model = value.to_string(),
                "language" => this.english = value == "en",
                "show_all_devices" => this.show_all_devices = value == "1",
                "theme" => {
                    this.theme = match value {
                        "dark" => Theme::Dark,
                        "system" => Theme::System,
                        "ocean" => Theme::Ocean,
                        "forest" => Theme::Forest,
                        "solarized" => Theme::Solarized,
                        _ => Theme::Light,
                    }
                }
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
            "input={}\nmodel={}\nlanguage={}\ntheme={}\nshow_all_devices={}\n",
            self.input,
            self.model,
            if self.english { "en" } else { "es" },
            match self.theme {
                Theme::Light => "light",
                Theme::Dark => "dark",
                Theme::System => "system",
                Theme::Ocean => "ocean",
                Theme::Forest => "forest",
                Theme::Solarized => "solarized",
            },
            self.show_all_devices as u8,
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
    fn has_mic(&self) -> bool {
        self.slots.iter().any(|s| s.enabled && !s.sink)
    }
    fn devices(&self, names: &[String], outputs: &[Vec<Device>]) -> Vec<graph::VirtualDevice> {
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
                let monitor = match slot.monitor.as_str() {
                    "" => graph::MonitorTarget::Off,
                    DEFAULT_MONITOR => graph::MonitorTarget::SystemDefault,
                    name => names
                        .iter()
                        .position(|n| n == name)
                        .map(|i| graph::MonitorTarget::Device(outputs[i].clone()))
                        .unwrap_or(graph::MonitorTarget::Off),
                };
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

// Keep every ALSA layer in enumeration order under its visible label.
fn device_list<T: ToString + Clone>(all: &[T], show_all: bool) -> (Vec<String>, Vec<Vec<T>>) {
    const PLUGINS: [&str; 7] = [
        "discard all samples",
        "rate converter",
        "jack audio",
        "open sound system",
        "speex dsp",
        "upmix",
        "downmix",
    ];
    let mut names = Vec::new();
    let mut groups: Vec<Vec<T>> = Vec::new();
    let mut seen = std::collections::HashMap::new();
    for device in all {
        let raw = device.to_string();
        if !show_all {
            let lower = raw.to_ascii_lowercase();
            if PLUGINS.iter().any(|plugin| lower.contains(plugin)) {
                continue;
            }
        }
        let mut name = raw.replace(['/', '|', '&', '\t', '@', '\\'], " ");
        let (index, count) = seen.entry(name.clone()).or_insert((groups.len(), 0usize));
        *count += 1;
        if *count > 1 {
            if !show_all {
                groups[*index].push(device.clone());
                continue;
            }
            name.push_str(&format!(" ({count})"));
        }
        names.push(name);
        groups.push(vec![device.clone()]);
    }
    (names, groups)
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
    populate(&mut choice, first, names, saved);
    choice
}

fn populate(choice: &mut Choice, first: &str, names: &[String], saved: &str) {
    choice.clear();
    choice.add_choice(first);
    for name in names {
        // Physical display names have @ stripped, so only the sentinel translates.
        if name == DEFAULT_MONITOR {
            choice.add_choice(tr("default"));
        } else {
            choice.add_choice(&format!(" {name}"));
        }
    }
    choice.set_value(selection_index(names, saved));
}

fn selection_index(names: &[String], saved: &str) -> i32 {
    names
        .iter()
        .position(|n| n == saved)
        .map_or(0, |i| i as i32 + 1)
}

fn selected(index: i32, names: &[String]) -> String {
    names.get((index - 1) as usize).cloned().unwrap_or_default()
}

fn slot_switch(y: i32, enabled: bool) -> ToggleButton {
    let mut switch = ToggleButton::new(42, y + 5, 38, 20, "");
    switch.set_value(enabled);
    switch.draw(|button| {
        let (x, y) = (button.x(), button.y());
        draw::set_draw_color(if button.value() { ACTIVE } else { IDLE });
        draw::draw_rounded_rectf(x, y, 38, 20, 10);
        draw::set_draw_color(Color::White);
        draw::draw_pie(
            x + if button.value() { 21 } else { 3 },
            y + 3,
            14,
            14,
            0.,
            360.,
        );
    });
    switch
}

struct Row {
    activity: Frame,
    enabled: ToggleButton,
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
                // A freshly activated monitor defaults to following the
                // system output instead of staying off.
                if self.monitor.value() == 0 {
                    self.monitor.set_value(1);
                }
            } else {
                self.monitor.deactivate();
            }
            // FLTK does not repaint the enable state change on its own.
            self.monitor.redraw();
        }
        Slot {
            enabled: self.enabled.value(),
            name: self.name.value().replace(['\r', '\n'], " "),
            sink,
            monitor: selected(self.monitor.value(), names),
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
    let mut config = Config::load();
    lang::set_english(config.english);
    let _app = app::App::default();
    let defaults = [Color::Background, Color::Background2, Color::Foreground].map(|c| c.to_rgb());
    let host = cpal::default_host();
    let all_inputs: Vec<_> = host.input_devices().into_iter().flatten().collect();
    let all_outputs: Vec<_> = host.output_devices()?.collect();
    let (mut input_names, mut inputs) = device_list(&all_inputs, config.show_all_devices);
    let (mut output_names, mut outputs) = device_list(&all_outputs, config.show_all_devices);
    let mut monitor_keys = output_names.clone();
    monitor_keys.insert(0, DEFAULT_MONITOR.to_owned());
    let mut window = Window::new(200, 200, 720, 374, tr("title"));
    let tabs = Tabs::new(12, 12, 696, 350, "");
    let mut general = Group::new(12, 44, 696, 318, tr("general"));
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
    config.input = selected(input.value(), &input_names);
    let mut model = selector(220, 154, 340, tr("model"), &MODELS.join("|"), &[], "");
    if let Some(i) = MODELS.iter().position(|&m| m == config.model) {
        model.set_value(i as i32);
    }
    input.emit(changed, ());
    model.emit(changed, ());
    let mut toggle = ToggleButton::new(220, 214, 340, 36, tr("start"));
    let mut meter = Progress::new(220, 266, 340, 12, "");
    meter.set_minimum(0.);
    meter.set_maximum(1.);
    let meter_bg = meter.color();
    let meter_selection = meter.selection_color();
    let toggle_selection = toggle.selection_color();
    let apply_theme = |theme: Theme, meter: &mut Progress, toggle: &mut ToggleButton| {
        theme.apply(defaults);
        meter.set_color(if theme == Theme::Light {
            Color::from_rgb(230, 230, 230)
        } else {
            meter_bg
        });
        meter.set_selection_color(if theme == Theme::System {
            meter_selection
        } else {
            ACTIVE
        });
        toggle.set_selection_color(if theme == Theme::System {
            toggle_selection
        } else {
            ACTIVE
        });
    };
    apply_theme(config.theme, &mut meter, &mut toggle);
    general.end();

    let mut devices = Group::new(12, 44, 696, 318, tr("devices"));
    let mut enabled_label = Frame::new(24, 54, 68, 26, tr("enabled"));
    let mut name_label = Frame::new(100, 54, 204, 26, tr("name"));
    let mut kind_label = Frame::new(314, 54, 138, 26, tr("kind"));
    let mut monitor_label = Frame::new(462, 54, 230, 26, tr("monitor"));
    let mut rows: [Row; 6] = std::array::from_fn(|i| {
        let slot = &config.slots[i];
        let y = 84 + 40 * i as i32;
        let mut activity = Frame::new(24, y + 9, 12, 12, "");
        activity.set_frame(FrameType::FlatBox);
        activity.set_color(IDLE);
        let mut enabled = slot_switch(y, slot.enabled);
        let mut name = Input::new(100, y, 204, 30, "");
        name.set_value(&slot.name);
        let mut kind = Choice::new(314, y, 138, 30, "");
        kind.add_choice(tr("mic"));
        kind.add_choice(tr("sink"));
        kind.set_value(slot.sink as i32);
        let mut monitor = selector(462, y, 230, "", tr("off"), &monitor_keys, &slot.monitor);
        if !slot.sink {
            monitor.deactivate();
        }
        enabled.emit(changed, ());
        name.set_trigger(CallbackTrigger::Changed);
        name.emit(changed, ());
        kind.emit(changed, ());
        monitor.emit(changed, ());
        Row {
            activity,
            enabled,
            name,
            kind,
            monitor,
        }
    });
    let mut apply_label = Frame::new(24, 322, 668, 28, tr("apply"));
    devices.end();

    let mut settings = Group::new(12, 44, 696, 318, tr("settings"));
    let mut language = selector(220, 112, 340, tr("language"), tr("languages"), &[], "");
    language.set_value(config.english as i32);
    language.emit(changed, ());
    let mut theme = selector(220, 164, 340, tr("theme"), tr("themes"), &[], "");
    theme.set_value(config.theme as i32);
    theme.emit(changed, ());
    let mut show_all = CheckButton::new(220, 216, 340, 30, tr("show_all_devices"));
    show_all.set_value(config.show_all_devices);
    show_all.emit(changed, ());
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
    if !config.has_mic() {
        input.deactivate();
    }
    window.show();
    let mut worker: Option<Worker> = None;
    let mut feedback: Option<Arc<Feedback>> = None;
    let mut previous = (String::new(), 0);
    let mut smoothed = 0f32;
    let poll = Duration::from_millis(50);
    let mut next_poll = Instant::now() + poll;
    loop {
        app::wait_for(
            next_poll
                .saturating_duration_since(Instant::now())
                .as_secs_f64(),
        )?;
        if edits.recv().is_some() {
            config.input = selected(input.value(), &input_names);
            config.model = MODELS[model.value() as usize].to_string();
            let old_theme = config.theme;
            let old_language = config.english;
            config.english = language.value() == 1;
            config.theme = match theme.value() {
                1 => Theme::Dark,
                2 => Theme::System,
                3 => Theme::Ocean,
                4 => Theme::Forest,
                5 => Theme::Solarized,
                _ => Theme::Light,
            };
            config.slots = std::array::from_fn(|i| rows[i].slot(&monitor_keys));
            let relabel = old_language != config.english;
            if relabel {
                lang::set_english(config.english);
                window.set_label(tr("title"));
                general.set_label(tr("general"));
                devices.set_label(tr("devices"));
                settings.set_label(tr("settings"));
                input.set_label(tr("mic"));
                model.set_label(tr("model"));
                toggle.set_label(tr(if toggle.value() { "stop" } else { "start" }));
                enabled_label.set_label(tr("enabled"));
                name_label.set_label(tr("name"));
                kind_label.set_label(tr("kind"));
                monitor_label.set_label(tr("monitor"));
                apply_label.set_label(tr("apply"));
                language.set_label(tr("language"));
                theme.set_label(tr("theme"));
                show_all.set_label(tr("show_all_devices"));
                theme.clear();
                theme.add_choice(tr("themes"));
                theme.set_value(config.theme as i32);
                for (row, slot) in rows.iter_mut().zip(&config.slots) {
                    row.kind.clear();
                    row.kind.add_choice(tr("mic"));
                    row.kind.add_choice(tr("sink"));
                    row.kind.set_value(slot.sink as i32);
                }
                show.set_text(tr("show"));
                power.set_text(tr("power"));
                quit.set_text(tr("quit"));
                if let Ok(tray) = &tray {
                    let _ = tray.set_tooltip(Some(tr("title")));
                }
            }
            if old_theme != config.theme {
                apply_theme(config.theme, &mut meter, &mut toggle);
            }
            let rebuild = show_all.value() != config.show_all_devices;
            if rebuild {
                config.show_all_devices = show_all.value();
                (input_names, inputs) = device_list(&all_inputs, config.show_all_devices);
                (output_names, outputs) = device_list(&all_outputs, config.show_all_devices);
                monitor_keys = output_names.clone();
                monitor_keys.insert(0, DEFAULT_MONITOR.to_owned());
            }
            if rebuild || relabel {
                populate(&mut input, tr("default"), &input_names, &config.input);
                // A saved device hidden by the filter falls back to the first
                // entry in the menu; keep the saved name instead of clobbering
                // it, so unhiding restores the original selection.
                let hidden = |saved: &str, names: &[String]| {
                    !saved.is_empty() && !names.contains(&saved.to_string())
                };
                if !hidden(&config.input, &input_names) {
                    config.input = selected(input.value(), &input_names);
                }
                for (row, slot) in rows.iter_mut().zip(&mut config.slots) {
                    populate(&mut row.monitor, tr("off"), &monitor_keys, &slot.monitor);
                    if !hidden(&slot.monitor, &monitor_keys) {
                        slot.monitor = selected(row.monitor.value(), &monitor_keys);
                    }
                }
            }
            if rebuild || relabel || old_theme != config.theme {
                window.redraw();
            }
            config.save();
        }
        let has_mic = config.has_mic();
        if has_mic != input.active() {
            if has_mic {
                input.activate();
            } else {
                input.deactivate();
            }
        }
        if !window.shown() && tray.is_err() {
            break;
        }
        if let Ok(event) = MenuEvent::receiver().try_recv() {
            if event.id == *quit.id() {
                break;
            }
            if event.id == *show.id() {
                window.show();
            }
            if event.id == *power.id() {
                toggle.set_value(!toggle.value());
            }
        }
        if worker
            .as_ref()
            .is_some_and(|w| w.thread.as_ref().unwrap().is_finished())
        {
            toggle.set_value(false);
        }
        // Capture can fail while the output pipelines continue running.
        if let Some(message) = feedback.as_ref().and_then(|f| f.take_error()) {
            fltk::dialog::alert(
                window.x() + window.w() / 2,
                window.y() + window.h() / 2,
                &message,
            );
        }
        if worker.is_some()
            && (!toggle.value() || previous.0 != config.input || previous.1 != model.value())
        {
            drop(worker.take());
            feedback = None;
            next_poll = Instant::now();
            toggle.set_label(tr("start"));
            if let Ok(tray) = &tray {
                let _ = tray.set_icon(Some(icon(false)?));
            }
        }
        if toggle.value() && worker.is_none() {
            let (i, m) = (input.value(), model.value());
            let source = if !has_mic {
                None
            } else if i == 0 {
                host.default_input_device().map(|device| vec![device])
            } else {
                inputs.get((i - 1) as usize).cloned()
            };
            let devices = config.devices(&output_names, &outputs);
            let model_name = MODELS[m as usize];
            let stop = Stop::default();
            let flag = stop.clone();
            let fb = Arc::new(Feedback::default());
            let fb_thread = fb.clone();
            let thread = thread::spawn(move || {
                let result = graph::live(source, devices, model_name, flag, fb_thread.clone());
                for active in &fb_thread.activity {
                    active.store(false, Ordering::Relaxed);
                }
                if let Err(e) = &result {
                    fb_thread.report_error(format!("{}: {e:#}", tr("audio")));
                }
                result
            });
            worker = Some(Worker {
                stop,
                thread: Some(thread),
            });
            feedback = Some(fb);
            previous = (config.input.clone(), m);
            toggle.set_label(tr("stop"));
            if let Ok(tray) = &tray {
                let _ = tray.set_icon(Some(icon(true)?));
            }
        }
        // FLTK can wake early for redraws. Consume activity only once per interval.
        if Instant::now() >= next_poll {
            next_poll = Instant::now() + poll;
            let level = feedback.as_ref().map_or(0., |f| f.take_level());
            smoothed = level.max(smoothed * 0.75);
            meter.set_value((smoothed * 2.5).min(1.) as f64);
            for (i, row) in rows.iter_mut().enumerate() {
                let active = feedback
                    .as_ref()
                    .is_some_and(|f| f.activity[i].swap(false, Ordering::Relaxed));
                let color = if active && row.enabled.value() {
                    Color::from_rgb(60, 180, 90)
                } else {
                    IDLE
                };
                if row.activity.color() != color {
                    row.activity.set_color(color);
                    row.activity.redraw();
                }
            }
        }
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_missing_config_enables_the_first_microphone() {
        let first = Config::from_file(Err(std::io::ErrorKind::NotFound.into()));
        assert!(!first.show_all_devices);
        assert!(first.slots[0].enabled && !first.slots[0].sink);
        assert_eq!(first.slots[0].name, tr("title"));
        assert!(first.slots[1..]
            .iter()
            .all(|s| !s.enabled && s.name.is_empty()));

        let empty = Config::from_file(Ok(String::new()));
        assert!(empty.slots.iter().all(|s| !s.enabled && s.name.is_empty()));
        let saved = Config::from_file(Ok(
            "show_all_devices=1\ndev2.enabled=1\ndev2.kind=sink".into()
        ));
        assert!(saved.show_all_devices);
        assert!(!saved.slots[0].enabled && saved.slots[0].name.is_empty());
        assert!(saved.slots[1].enabled && saved.slots[1].sink);
    }

    #[test]
    fn simplified_devices_keep_servers_and_group_hardware_layers() {
        let all = [
            "Discard all samples (playback) or generate zero samples (capture)",
            "Rate Converter Plugin Using Libav FFmpeg Library",
            "Rate Converter Plugin Using Samplerate Library",
            "Rate Converter Plugin Using Speex Resampler",
            "JACK Audio Connection Kit",
            "Open Sound System",
            "Plugin using Speex DSP (resample, agc, denoise, echo, dereverb)",
            "Plugin for channel upmix (4,6,8)",
            "Plugin for channel downmix (stereo) with a simple spacialization",
            "PipeWire Sound Server",
            "PulseAudio Sound Server",
            "Default ALSA Output (currently PipeWire Media Server)",
            "HD-Audio Generic",
            "HD-Audio Generic",
            "EMEET SmartCam C960 Ultra, USB Audio",
            "EMEET SmartCam C960 Ultra, USB Audio",
            "EMEET SmartCam C960 Ultra, USB Audio",
            "EMEET SmartCam C960 Ultra, USB Audio",
            "USB/Mic",
            "USB|Mic",
        ];
        let (names, devices) = device_list(&all, false);
        assert_eq!(
            devices,
            [
                &all[9..10],
                &all[10..11],
                &all[11..12],
                &all[12..14],
                &all[14..18],
                &all[18..20]
            ]
        );
        assert_eq!(
            names,
            [all[9], all[10], all[11], all[12], all[14], "USB Mic"]
        );
        let (names, devices) = device_list(&all, true);
        assert_eq!(devices, all.map(|device| vec![device]));
        assert_eq!(names[13], "HD-Audio Generic (2)");
        assert_eq!(names[17], "EMEET SmartCam C960 Ultra, USB Audio (4)");
    }

    #[test]
    fn nonadjacent_variants_preserve_menu_and_retry_order() {
        let (names, groups) = device_list(&["USB/Mic", "Other", "USB|Mic", "USB@Mic"], false);
        assert_eq!(names, ["USB Mic", "Other"]);
        assert_eq!(
            groups,
            [vec!["USB/Mic", "USB|Mic", "USB@Mic"], vec!["Other"]]
        );
    }

    #[test]
    fn monitor_values_round_trip_independently_of_labels() {
        let keys = [
            DEFAULT_MONITOR.to_owned(),
            "System default".to_owned(),
            "Predeterminado del sistema".to_owned(),
        ];
        for (index, value) in [
            "",
            "@default",
            "System default",
            "Predeterminado del sistema",
        ]
        .iter()
        .enumerate()
        {
            assert_eq!(selection_index(&keys, value), index as i32);
            assert_eq!(selected(index as i32, &keys), *value);
        }
    }

    #[test]
    fn output_only_ignores_disabled_microphones() {
        let mut config = Config::default();
        config.slots[5] = Slot {
            enabled: true,
            sink: true,
            monitor: "@default".into(),
            ..Slot::default()
        };
        assert!(!config.has_mic());
        let devices = config.devices(&[], &[]);
        assert_eq!(devices[0].slot, 6);
        assert!(matches!(
            devices[0].kind,
            graph::Kind::Sink(graph::MonitorTarget::SystemDefault)
        ));
        config.slots[2].enabled = true;
        assert!(config.has_mic());
    }
}
