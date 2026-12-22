//! The screen. Maps session state to components, and component values to events.

mod cables;
mod controls;
mod stage;

use crate::shell::Message;
use gui_core::{Event, Session};
use gui_tokens::space;
use gui_widgets::{field, icon_button, meta, pill_button, title, Icon};
use iced::{
    widget::{column, container, row},
    Center, Element, Fill, FillPortion,
};

pub fn root(session: &Session, cables_open: bool) -> Element<'_, Message> {
    let screen = column![
        header(session),
        stage::view(session),
        row![
            controls::equalizer(session).width(FillPortion(4)),
            controls::model(session).width(FillPortion(3)),
        ]
        .height(210)
        .spacing(space::L),
        row![
            controls::reduction(session).width(FillPortion(1)),
            controls::fine_tuning(session).width(FillPortion(1)),
            controls::audio(session).width(FillPortion(1)),
        ]
        .height(210)
        .spacing(space::L),
    ]
    .spacing(space::L)
    .padding([space::L, space::XL]);
    if cables_open {
        cables::dialog(session, screen)
    } else {
        screen.into()
    }
}

/// A message that is sent only when the action is available.
fn send(ready: bool, event: Event) -> Option<Message> {
    ready.then_some(Message::Session(event))
}

fn header(session: &Session) -> Element<'_, Message> {
    let idle = session.busy().is_none();
    let open = idle.then_some(Message::PickInput);
    let save = session.can_save().then_some(Message::PickOutput);
    let files = row![
        field(icon_button(Icon::Load, open), "OPEN"),
        field(icon_button(Icon::Save, save), "SAVE"),
        pill_button("RESET", Some(Message::Session(Event::ResetSettings))),
    ]
    .spacing(space::L);
    row![
        column![title("NNNOISELESS"), meta("AI noise reduction for speech")].spacing(space::XS),
        container(controls::devices(session)).center_x(Fill),
        files,
    ]
    .align_y(Center)
    .into()
}
