//! The control panels, in the order the signal goes through them.

use super::send;
use crate::shell::Message;
use gui_core::{
    Cable, ChannelLink, Device, Event, Model, Monitor, Param, Session, Task, EQ_BANDS, EQ_LIMIT_DB,
    STREAM_RATE,
};
use gui_tokens::space;
use gui_widgets::{
    field, icon_button, knob_compact, knob_large, knob_small, label, meta, pill_button,
    primary_button, progress, section, segmented, select, select_locked, value_pill, EqBand,
    EqCurve, Icon, Knob, Meter, Segment,
};
use iced::{
    widget::{column, row, Container},
    Center, Element,
};

/// Bottom of the level meters.
const FLOOR_DB: f32 = 60.0;
/// Frequency range of the equalizer display.
const LOW_HZ: f32 = 30.0;
const HIGH_HZ: f32 = 18_000.0;
const CURVE_POINTS: usize = 160;

fn set(param: Param) -> impl Fn(f32) -> Message {
    move |fraction| Message::Session(Event::SetParam(param, fraction))
}

fn knob<'a>(session: &Session, param: Param, label: &'a str) -> Knob<'a> {
    let settings = session.settings();
    Knob {
        label,
        display: settings.display(param),
        value: settings.fraction(param),
        default: param.default_fraction(),
        step: param.step_fraction(),
        enabled: session.model().tunable,
    }
}

pub fn switch<'a>(on: bool, enabled: bool, event: impl Fn(bool) -> Event) -> Element<'a, Message> {
    segmented(
        [("ON", true), ("OFF", false)].map(|(label, value)| Segment {
            label,
            selected: enabled && on == value,
            on_press: send(enabled, event(value)),
        }),
    )
}

pub fn equalizer(session: &Session) -> Container<'_, Message> {
    let eq = &session.settings().eq;
    let rate = if session.is_live() {
        STREAM_RATE
    } else {
        session
            .source()
            .map_or(STREAM_RATE, |track| track.audio.rate())
    };
    let high_hz = HIGH_HZ.min(rate as f32 * 0.5);
    let low_hz = LOW_HZ.min(high_hz * 0.1);
    let octaves = (high_hz / low_hz).ln();
    // For low-rate files, multiple filters may share a clamped frequency.
    // Keep their controls separate instead of drawing overlapping handles.
    let separate_controls = rate as f32 * 0.45 < EQ_BANDS.last().unwrap().0;
    let height = |db: f32| 0.5 + db / (2.0 * EQ_LIMIT_DB);
    let curve = EqCurve {
        bands: if separate_controls {
            Vec::new()
        } else {
            EQ_BANDS
                .iter()
                .enumerate()
                .map(|(i, &(hz, label))| EqBand {
                    at: (hz / low_hz).ln() / octaves,
                    value: eq.fraction(i),
                    label,
                })
                .collect()
        },
        response: (0..CURVE_POINTS)
            .map(|i| low_hz * (octaves * i as f32 / (CURVE_POINTS - 1) as f32).exp())
            .map(|hz| height(eq.response_db(hz, rate)))
            .collect(),
        enabled: eq.enabled,
    };
    let controls = row![
        label("LOW CUT"),
        switch(eq.low_cut, eq.enabled, Event::SetLowCut),
        label("EQ"),
        switch(eq.enabled, true, Event::SetEqEnabled),
    ]
    .spacing(space::S)
    .align_y(Center);
    let on_change = |band, value| Message::Session(Event::SetEqBand(band, value));
    let content = if separate_controls {
        let knobs =
            EQ_BANDS
                .iter()
                .enumerate()
                .fold(row![].spacing(space::S), |row, (i, &(_, label))| {
                    row.push(knob_compact(
                        Knob {
                            label,
                            display: format!("{:+.1} dB", eq.gain_db(i)),
                            value: eq.fraction(i),
                            default: 0.5,
                            step: 1.0 / 48.0,
                            enabled: eq.enabled,
                        },
                        move |value| on_change(i, value),
                    ))
                });
        column![
            curve.view(on_change),
            meta(format!(
                "Response: {low_hz:.0}–{high_hz:.0} Hz ({rate} Hz source)"
            )),
            knobs
        ]
        .spacing(space::S)
        .into()
    } else {
        curve.view(on_change)
    };
    section("1  INPUT EQUALIZER", controls, content)
}

pub fn model(session: &Session) -> Container<'_, Message> {
    let current = session.model();
    let denoising = matches!(session.busy(), Some(b) if b.task == Task::Denoising);
    let choose = select(
        session.models(),
        Some(current.clone()),
        300.0,
        |m: Model| Message::Session(Event::SetModel(m.id)),
    );
    let action: Element<'_, Message> = if denoising {
        let done = session.busy().map_or(0.0, |b| b.progress);
        column![label("DENOISING"), progress(done, 120.0)]
            .spacing(space::S)
            .align_x(Center)
            .into()
    } else {
        primary_button("DENOISE FILE", send(session.can_denoise(), Event::Denoise))
    };
    let import = session.busy().is_none().then_some(Message::PickModel);
    let content = column![
        choose,
        meta(&current.summary),
        row![action, pill_button("ADD .RNN", import)]
            .spacing(space::M)
            .align_y(Center),
    ]
    .spacing(space::M)
    .align_x(Center);
    section("2  AI MODEL", meta(""), content)
}

pub fn reduction(session: &Session) -> Container<'_, Message> {
    let large = |param, label| knob_large(knob(session, param, label), set(param));
    let controls: Element<'_, Message> = if session.model().tunable {
        let link = select(
            &ChannelLink::ALL,
            Some(session.settings().link),
            140.0,
            |l| Message::Session(Event::SetLink(l)),
        );
        row![label("CHANNELS"), link]
            .spacing(space::S)
            .align_y(Center)
            .into()
    } else {
        meta("Automatic with this model").into()
    };
    let knobs = row![
        large(Param::MaxAttenuation, "MAX\nREDUCTION"),
        large(Param::VadThreshold, "VOICE\nGATE"),
        large(Param::Lookahead, "LOOK\nAHEAD"),
    ]
    .spacing(space::M);
    section("3  NOISE REDUCTION", controls, knobs)
}

pub fn fine_tuning(session: &Session) -> Container<'_, Message> {
    let settings = session.settings();
    let tunable = session.model().tunable;
    let small = |param, label| knob_small(knob(session, param, label), set(param));
    let content = column![
        row![
            small(Param::GainDecay, "GAIN DECAY"),
            small(Param::GainRise, "GAIN RISE"),
        ]
        .spacing(space::S),
        row![
            small(Param::SilenceDecay, "SILENCE DECAY"),
            small(Param::PitchInterval, "PITCH INTERVAL"),
        ]
        .spacing(space::S),
    ]
    .spacing(space::S);
    let controls = row![
        label("PITCH"),
        switch(settings.pitch_filter, tunable, Event::SetPitchFilter),
        label("PHASE"),
        switch(
            settings.phase_compensation,
            tunable,
            Event::SetPhaseCompensation
        ),
    ]
    .spacing(space::XS)
    .align_y(Center);
    section("4  FINE TUNING", controls, content)
}

pub fn audio(session: &Session) -> Container<'_, Message> {
    let settings = session.settings();
    let line = |caption, param: Param, peaks: Option<[f32; 2]>| {
        let level = |db: f32| ((db + FLOOR_DB) / FLOOR_DB).clamp(0.0, 1.0);
        let meter = Meter {
            levels: peaks.map_or([0.0; 2], |p| p.map(level)),
            value: settings.fraction(param),
            default: param.default_fraction(),
            step: param.step_fraction(),
        };
        row![
            label(caption).width(50),
            value_pill(settings.display(param)),
            meter.view(set(param)),
        ]
        .spacing(space::M)
        .align_y(Center)
    };
    let gain = settings.get(Param::InputGain);
    let (input, output) = match session.scope() {
        Some(scope) => (Some(&scope.input), Some(&scope.output)),
        None => (
            session.source().map(|t| &t.overview),
            session.result().map(|t| &t.overview),
        ),
    };
    let input = input.map(|o| o.peak_db.map(|db| db + gain));
    // The output gain is already part of the result.
    let output = output.map(|o| o.peak_db);

    let controls = row![label("LISTEN"), monitor(session)]
        .spacing(space::S)
        .align_y(Center);
    let content = column![
        line("INPUT", Param::InputGain, input),
        line("OUTPUT", Param::OutputGain, output),
    ]
    .spacing(space::L);
    section("5  LEVELS", controls, content)
}

pub fn monitor(session: &Session) -> Element<'_, Message> {
    segmented(
        [
            ("OFF", Monitor::Off),
            ("INPUT", Monitor::Input),
            ("OUTPUT", Monitor::Output),
        ]
        .map(|(label, value)| Segment {
            label,
            selected: session.monitor() == value,
            on_press: send(true, Event::SetMonitor(value)),
        }),
    )
}

/// Width of a device list.
const DEVICE: f32 = 250.0;

/// A device list, or only its value while a stream holds the device.
fn device<'a>(
    session: &Session,
    list: &[Device],
    current: &Device,
    event: fn(Device) -> Event,
) -> Element<'a, Message> {
    if session.is_live() {
        return select_locked(current, DEVICE);
    }
    select(list, Some(current.clone()), DEVICE, move |d| {
        Message::Session(event(d))
    })
}

pub fn output_device(session: &Session) -> Element<'_, Message> {
    let list = &session.devices().outputs;
    device(session, list, session.output(), Event::SetOutput)
}

/// Sound devices and virtual cables, for the header.
pub fn devices(session: &Session) -> Element<'_, Message> {
    let list = &session.devices().inputs;
    let input = device(session, list, session.input(), Event::SetInput);
    let refresh = (!session.is_live()).then_some(Message::RefreshDevices);
    let connected = [Cable::Microphone, Cable::Speaker]
        .iter()
        .any(|&cable| session.is_connected(cable));
    let cables = icon_button(Icon::Cable, Some(Message::ShowCables(true)));
    row![
        field(input, "INPUT FROM"),
        field(output_device(session), "LISTEN ON"),
        field(cables, if connected { "CABLES ON" } else { "CABLES" }),
        field(icon_button(Icon::Refresh, refresh), "RESCAN"),
    ]
    .spacing(space::M)
    .into()
}
