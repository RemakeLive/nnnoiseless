//! The dialog that creates virtual cables and connects them with the outputs.

use super::controls::{monitor, output_device, switch};
use crate::shell::Message;
use gui_core::{Cable, Event, Session};
use gui_tokens::space;
use gui_widgets::{label, meta, modal, panel};
use iced::{
    widget::{column, row, space as gap, Column},
    Center, Element, Fill,
};

pub fn dialog<'a>(
    session: &'a Session,
    screen: impl Into<Element<'a, Message>>,
) -> Element<'a, Message> {
    let content = column![
        cable(
            session,
            Cable::Microphone,
            "VIRTUAL MICROPHONE",
            "Sends your clean voice to other apps. In Discord, Zoom or OBS, choose \
             \"NNNoiseless Microphone\" as the microphone.",
            "SEND OUTPUT",
        ),
        cable(
            session,
            Cable::Speaker,
            "VIRTUAL SPEAKER",
            "Cleans what other apps play, instead of your microphone. In the app, choose \
             \"NNNoiseless Speaker\" as the speaker.",
            "USE AS INPUT",
        ),
        card(
            "WHAT YOU HEAR",
            "Plays the signal for you while live. Use headphones with a microphone.",
            row![
                output_device(session),
                gap::horizontal(),
                label("LISTEN"),
                monitor(session),
            ],
        ),
        meta(hint(session)),
    ]
    .spacing(space::M);
    modal(
        screen,
        "VIRTUAL CABLES",
        meta(&session.cables().server),
        content,
        Message::ShowCables(false),
    )
}

fn hint(session: &Session) -> &str {
    if let Some(error) = session.cable_error() {
        error
    } else if session.is_live() {
        "Live. Stop to remove a cable or to change the input."
    } else {
        "Press LIVE to start. Cables stay until you turn them off or log out."
    }
}

fn cable<'a>(
    session: &'a Session,
    cable: Cable,
    name: &'a str,
    purpose: &'a str,
    connect: &'a str,
) -> Element<'a, Message> {
    let exists = session.cables().get(cable).is_some();
    let controls = row![
        label("CABLE"),
        switch(exists, session.can_switch(cable), move |on| {
            Event::SwitchCable(cable, on)
        }),
        gap::horizontal(),
        label(connect),
        switch(
            session.is_connected(cable),
            session.can_connect(cable),
            move |on| Event::ConnectCable(cable, on)
        ),
    ];
    card(name, purpose, controls)
}

fn card<'a>(
    name: &'a str,
    purpose: &'a str,
    controls: iced::widget::Row<'a, Message>,
) -> Element<'a, Message> {
    let content: Column<'_, Message> = column![
        label(name),
        meta(purpose),
        controls.spacing(space::S).align_y(Center),
    ];
    panel(content.spacing(space::M))
        .padding(space::M)
        .width(Fill)
        .into()
}
