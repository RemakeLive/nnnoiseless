use crate::{panel, style::color, text::heading, Icon};
use gui_tokens::{color as token, size, space};
use iced::{
    widget::{center, column, container, mouse_area, opaque, row, space as gap, stack},
    Center, Element,
};

/// A dialog over `base`, which stays visible but cannot be used. The close button and
/// a click outside the dialog send `on_close`.
pub fn modal<'a, M: Clone + 'a>(
    base: impl Into<Element<'a, M>>,
    title: &'a str,
    controls: impl Into<Element<'a, M>>,
    content: impl Into<Element<'a, M>>,
    on_close: M,
) -> Element<'a, M> {
    let close = crate::icon_button(Icon::Close, Some(on_close.clone()));
    let header = row![heading(title), gap::horizontal(), controls.into(), close]
        .spacing(space::M)
        .align_y(Center);
    let dialog = panel(column![header, content.into()].spacing(space::L))
        .padding(space::L)
        .width(size::DIALOG);
    let scrim = center(opaque(dialog)).style(|_| container::Style {
        background: Some(color(token::SCRIM).into()),
        ..Default::default()
    });
    stack![base.into(), opaque(mouse_area(scrim).on_press(on_close))].into()
}
