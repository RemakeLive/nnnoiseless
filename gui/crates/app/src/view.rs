//! Screens. Maps session state to components, and component values to events.

use crate::shell::Message;
use gui_core::{ChannelLink, Event, Param, Session, Task, Track, View};
use gui_tokens::space;
use gui_widgets::{
    dock, field, icon_button, knob_large, knob_small, label, meta, panel, pill_button,
    primary_button, progress, segmented, select, title, value_pill, Icon, Knob, Marker, Meter,
    Segment, Waveform,
};
use iced::{
    widget::{column, container, row, space as gap, stack, Container},
    Center, Element, Fill, FillPortion,
};

/// Bottom of the level meters.
const FLOOR_DB: f32 = 60.0;

pub fn root<'a>(session: &'a Session, engine: &'a str) -> Element<'a, Message> {
    let pair = |left, right, height| {
        row![
            card(left).height(height).width(FillPortion(1)),
            card(right).height(height).width(FillPortion(1)),
        ]
        .spacing(space::L)
    };
    column![
        header(session),
        stage(session, engine),
        pair(main_knobs(session), fine_knobs(session), 190),
        pair(process(session), levels(session), 140),
    ]
    .spacing(space::L)
    .padding([space::L, space::XL])
    .into()
}

fn card<'a>(content: Element<'a, Message>) -> Container<'a, Message> {
    panel(content).padding([space::M, space::L]).center(Fill)
}

fn header(session: &Session) -> Element<'_, Message> {
    let view = [("ORIGINAL", View::Original), ("DENOISED", View::Denoised)];
    let view = segmented(view.map(|(label, view)| {
        Segment {
            label,
            selected: session.view() == view,
            on_press: match view {
                View::Original => session.source().is_some(),
                View::Denoised => session.result().is_some(),
            }
            .then_some(Message::Session(Event::Show(view))),
        }
    }));
    let load = session.busy().is_none().then_some(Message::PickInput);
    let save = session.can_save().then_some(Message::PickOutput);
    let files = row![
        field(icon_button(Icon::Load, load), "LOAD"),
        field(icon_button(Icon::Save, save), "SAVE"),
        pill_button("RESET", Some(Message::Session(Event::ResetSettings))),
    ]
    .spacing(space::L);
    row![
        container(field(view, "WAVEFORM")).width(FillPortion(1)),
        title("NNNOISELESS"),
        container(files).align_right(FillPortion(1)),
    ]
    .into()
}

fn stage<'a>(session: &'a Session, engine: &'a str) -> Element<'a, Message> {
    let source = session.source();
    let shown = match session.view() {
        View::Original => source,
        View::Denoised => session.result(),
    };
    let wave = match (shown, source) {
        (Some(track), Some(source)) => Waveform {
            peaks: &track.overview.peaks,
            rms: &track.overview.rms,
            ghost: match session.view() {
                View::Original => &[],
                View::Denoised => &source.overview.peaks,
            },
            markers: vec![Marker {
                at: track.overview.loudest,
                label: "PEAK".into(),
            }],
        },
        _ => Waveform::default(),
    };
    let details = shown.map_or(String::new(), describe);
    let footer = row![
        meta(status(session, engine)),
        gap::horizontal(),
        meta(details)
    ];
    let busy = session.busy().is_some();
    let send = |ready: bool, event| ready.then_some(Message::Session(event));
    let actions = dock([
        (
            Icon::Run,
            "RUN",
            send(session.can_denoise(), Event::Denoise),
        ),
        (
            Icon::Stop,
            "STOP",
            send(is_denoising(session), Event::Cancel),
        ),
        (
            Icon::Close,
            "CLEAR",
            send(source.is_some() && !busy, Event::Clear),
        ),
    ]);
    stack![
        panel(wave.view()).width(Fill).height(Fill),
        container(footer).padding(space::M).align_bottom(Fill),
        container(actions).center_x(Fill).align_bottom(Fill),
    ]
    .into()
}

fn status(session: &Session, engine: &str) -> String {
    let task = |task| match task {
        Task::Loading => "Loading...",
        Task::Denoising => "Denoising...",
        Task::Saving => "Saving...",
    };
    if let Some(busy) = session.busy() {
        task(busy.task).into()
    } else if let Some(notice) = session.notice() {
        notice.into()
    } else if session.is_stale() {
        "Settings changed. Run again to apply.".into()
    } else if session.source().is_some() {
        format!("{} | {engine}", session.name())
    } else {
        "Load a WAV file to start".into()
    }
}

fn describe(track: &Track) -> String {
    let audio = &track.audio;
    let layout = match audio.channels().len() {
        1 => "Mono".into(),
        2 => "Stereo".into(),
        n => format!("{n} channels"),
    };
    let khz = audio.rate() as f32 / 1000.0;
    format!("{khz} kHz | {layout} | {:.2} s", audio.seconds())
}

fn is_denoising(session: &Session) -> bool {
    session.busy().is_some_and(|b| b.task == Task::Denoising)
}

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
    }
}

fn main_knobs(session: &Session) -> Element<'_, Message> {
    let large = |param, label| knob_large(knob(session, param, label), set(param));
    row![
        large(Param::MaxAttenuation, "MAX\nREDUCTION"),
        large(Param::VadThreshold, "VOICE\nGATE"),
        large(Param::Lookahead, "LOOK\nAHEAD"),
    ]
    .spacing(space::XL)
    .into()
}

fn fine_knobs(session: &Session) -> Element<'_, Message> {
    let small = |param, label| knob_small(knob(session, param, label), set(param));
    row![
        column![
            small(Param::GainDecay, "GAIN DECAY"),
            small(Param::SilenceDecay, "SILENCE DECAY"),
        ]
        .spacing(space::L),
        column![
            small(Param::GainRise, "GAIN RISE"),
            small(Param::PitchInterval, "PITCH INTERVAL"),
        ]
        .spacing(space::L),
    ]
    .spacing(space::XL)
    .into()
}

fn toggle<'a>(on: bool, event: fn(bool) -> Event) -> Element<'a, Message> {
    segmented(
        [("ON", true), ("OFF", false)].map(|(label, value)| Segment {
            label,
            selected: on == value,
            on_press: Some(Message::Session(event(value))),
        }),
    )
}

fn process(session: &Session) -> Element<'_, Message> {
    let settings = session.settings();
    let action = if is_denoising(session) {
        primary_button("CANCEL", Some(Message::Session(Event::Cancel)))
    } else {
        let ready = session.can_denoise();
        primary_button("DENOISE", ready.then_some(Message::Session(Event::Denoise)))
    };
    let done = session.busy().map_or(0.0, |b| b.progress);
    row![
        field(
            toggle(settings.pitch_filter, Event::SetPitchFilter),
            "PITCH FILTER"
        ),
        field(
            toggle(settings.phase_compensation, Event::SetPhaseCompensation),
            "PHASE COMP"
        ),
        column![action, progress(done, 120.0)]
            .spacing(space::M)
            .align_x(Center),
    ]
    .spacing(space::XL)
    .into()
}

fn levels(session: &Session) -> Element<'_, Message> {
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
    let input = session
        .source()
        .map(|t| t.overview.peak_db.map(|db| db + gain));
    // The output gain is already part of the result.
    let output = session.result().map(|t| t.overview.peak_db);
    let link = select(&ChannelLink::ALL, settings.link, 140.0, |link| {
        Message::Session(Event::SetLink(link))
    });
    row![
        field(link, "CHANNELS"),
        column![
            line("INPUT", Param::InputGain, input),
            line("OUTPUT", Param::OutputGain, output),
        ]
        .spacing(space::M),
    ]
    .spacing(space::L)
    .align_y(Center)
    .into()
}
