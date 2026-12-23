//! Input and output signals, live or from a file.

use super::send;
use crate::shell::Message;
use gui_core::{Event, Overview, Session, Task, OVERVIEW_COLUMNS, SECONDS_PER_COLUMN};
use gui_tokens::space;
use gui_widgets::{dock, meta, panel, Icon, Marker, Waveform};
use iced::{
    widget::{column, container, row, space as gap, stack},
    Element, Fill,
};

pub fn view(session: &Session) -> Element<'_, Message> {
    let (input, output, live) = match session.scope() {
        Some(scope) => (Some(&scope.input), Some(&scope.output), true),
        None => (
            session.source().map(|t| &t.overview),
            session.result().map(|t| &t.overview),
            false,
        ),
    };
    let markers = |o: Option<&Overview>| match o {
        Some(o) if !live => vec![Marker {
            at: o.loudest,
            label: "PEAK".into(),
        }],
        _ => vec![],
    };
    let lanes = column![
        lane("INPUT", input, &[], markers(input)),
        // The input stays visible behind the output: the difference is what was removed.
        lane(
            "OUTPUT",
            output,
            match (input, output) {
                (Some(input), Some(_)) => &input.peaks,
                _ => &[],
            },
            vec![],
        ),
        gap::vertical().height(40),
    ];
    let idle = session.busy().is_none();
    let actions = dock([
        (
            Icon::Live,
            "LIVE",
            send(session.can_start_live(), Event::StartLive),
        ),
        (Icon::Stop, "STOP", send(session.can_stop(), Event::Stop)),
        (
            Icon::Close,
            "CLEAR",
            send(idle && session.source().is_some(), Event::Clear),
        ),
    ]);
    let footer = row![
        meta(status(session)),
        gap::horizontal(),
        meta(details(session)),
    ];
    stack![
        panel(lanes).width(Fill).height(Fill),
        container(footer)
            .padding([space::M, space::L])
            .align_bottom(Fill),
        container(actions).center_x(Fill).align_bottom(Fill),
    ]
    .into()
}

fn lane<'a>(
    label: &'a str,
    signal: Option<&'a Overview>,
    ghost: &'a [f32],
    markers: Vec<Marker>,
) -> Element<'a, Message> {
    Waveform {
        label,
        peaks: signal.map_or(&[], |o| &o.peaks),
        rms: signal.map_or(&[], |o| &o.rms),
        ghost,
        markers,
    }
    .view()
}

fn status(session: &Session) -> String {
    if let Some(notice) = session.notice() {
        return notice.into();
    }
    if let Some(scope) = session.scope() {
        return if scope.dropped {
            "Audio was lost. Try a lighter model.".into()
        } else {
            "Live. Nothing is saved until you choose SAVE.".into()
        };
    }
    match session.busy().map(|b| b.task) {
        Some(Task::Loading) => "Loading...".into(),
        Some(Task::Saving) => "Saving...".into(),
        Some(Task::Inspecting) => "Reading the model...".into(),
        Some(Task::Denoising | Task::Live) => "Working...".into(),
        None if session.is_stale() => "Settings changed. Denoise again to apply.".into(),
        None if session.source().is_some() => session.name().into(),
        None => "Go live or open a WAV file".into(),
    }
}

fn details(session: &Session) -> String {
    if let Some(scope) = session.scope() {
        let last = &scope.last;
        let speech = last
            .speech
            .map_or(String::new(), |p| format!("speech {:.0} % | ", p * 100.0));
        let window = OVERVIEW_COLUMNS as f32 * SECONDS_PER_COLUMN;
        return format!(
            "{speech}model delay {:.0} ms | load {:.0} % | last {window:.0} s",
            last.latency_ms,
            last.load * 100.0
        );
    }
    let Some(track) = session.result().or(session.source()) else {
        return String::new();
    };
    let audio = &track.audio;
    let layout = match audio.channels().len() {
        1 => "Mono".into(),
        2 => "Stereo".into(),
        n => format!("{n} channels"),
    };
    let khz = audio.rate() as f32 / 1000.0;
    format!("{khz} kHz | {layout} | {:.2} s", audio.seconds())
}
