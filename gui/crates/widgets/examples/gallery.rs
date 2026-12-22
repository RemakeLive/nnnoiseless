//! Every component on one screen, without the application.
//!
//! `cargo run -p gui-widgets --example gallery`
//!
//! Pass a path to write a PNG instead of opening a window.

use gui_widgets::*;
use iced::{
    widget::{column, container, row},
    Element, Fill,
};

#[derive(Clone, Debug)]
enum Message {
    Knob(f32),
    Fader(f32),
    Toggle(bool),
    Pick(&'static str),
    Press,
}

const OPTIONS: [&str; 3] = ["Random Walk", "Forward", "Backward"];

struct Gallery {
    knob: f32,
    fader: f32,
    on: bool,
    pick: &'static str,
    peaks: Vec<f32>,
    rms: Vec<f32>,
}

impl Default for Gallery {
    fn default() -> Self {
        let peaks: Vec<f32> = (0..400)
            .map(|i| i as f32 / 400.0)
            .map(|t| (0.35 + 0.25 * (t * 40.0).sin().powi(4)) * (1.0 - 0.8 * t))
            .collect();
        Self {
            knob: 0.6,
            fader: 0.5,
            on: true,
            pick: OPTIONS[0],
            rms: peaks.iter().map(|p| p * 0.5).collect(),
            peaks,
        }
    }
}

impl Gallery {
    fn update(&mut self, message: Message) {
        match message {
            Message::Knob(v) => self.knob = v,
            Message::Fader(v) => self.fader = v,
            Message::Toggle(on) => self.on = on,
            Message::Pick(p) => self.pick = p,
            Message::Press => {}
        }
    }

    fn knob(&self, label: &'static str, value: f32) -> Knob<'static> {
        Knob {
            label,
            display: format!("{:.0} %", value * 100.0),
            value,
            default: 0.5,
            step: 0.05,
        }
    }

    fn view(&self) -> Element<'_, Message> {
        let segments = [("ON", true), ("OFF", false)].map(|(label, on)| Segment {
            label,
            selected: self.on == on,
            on_press: Some(Message::Toggle(on)),
        });
        let buttons = row![
            field(segmented(segments), "SEGMENTED"),
            field(pill_button("PILL", Some(Message::Press)), "ENABLED"),
            field(pill_button("PILL", None), "DISABLED"),
            field(primary_button("PRIMARY", Some(Message::Press)), "ENABLED"),
            field(primary_button("PRIMARY", None), "DISABLED"),
            field(select(&OPTIONS, self.pick, 150.0, Message::Pick), "SELECT"),
            field(progress(self.knob, 120.0), "PROGRESS"),
        ]
        .spacing(20);
        let icons = [
            (Icon::Load, "LOAD"),
            (Icon::Save, "SAVE"),
            (Icon::Run, "RUN"),
            (Icon::Stop, "STOP"),
            (Icon::Close, "CLOSE"),
        ];
        let icons = row(icons.map(|(i, l)| field(icon_button(i, Some(Message::Press)), l)))
            .push(field(icon_button(Icon::Save, None), "DISABLED"))
            .spacing(20);
        let knobs = row![
            knob_large(self.knob("LARGE\nKNOB", self.knob), Message::Knob),
            knob_large(self.knob("ZERO", 0.0), Message::Knob),
            knob_small(self.knob("SMALL KNOB", self.knob), Message::Knob),
            knob_small(self.knob("FULL", 1.0), Message::Knob),
        ]
        .spacing(40);
        let wave = Waveform {
            peaks: &self.peaks,
            rms: &self.rms,
            ghost: &[],
            markers: vec![
                Marker {
                    at: 0.25,
                    label: "C3".into(),
                },
                Marker {
                    at: 1.0,
                    label: "END".into(),
                },
            ],
        };
        let meter = Meter {
            levels: [0.7, 0.5],
            value: self.fader,
            default: 0.5,
            step: 0.02,
        };
        let dock = dock([
            (Icon::Run, "RUN", Some(Message::Press)),
            (Icon::Close, "CLEAR", None),
        ]);
        container(
            column![
                title("COMPONENTS"),
                buttons,
                icons,
                knobs,
                panel(wave.view()).height(180).width(Fill),
                panel(meter.view(Message::Fader)).padding(20).width(Fill),
                dock,
                meta("Metadata | Stereo | 7.62 s"),
            ]
            .spacing(20),
        )
        .padding(28)
        .into()
    }
}

fn main() -> iced::Result {
    if let Some(path) = std::env::args().nth(1) {
        let gallery = Gallery::default();
        let mut ui =
            iced_test::Simulator::with_size(Default::default(), (1000.0, 800.0), gallery.view());
        let image = ui.snapshot(&theme()).expect("render the gallery");
        assert!(image.matches_image(path).expect("write the image"));
        return Ok(());
    }
    iced::application(Gallery::default, Gallery::update, Gallery::view)
        .title("Components")
        .theme(|_: &Gallery| theme())
        .window_size((1000.0, 800.0))
        .run()
}
