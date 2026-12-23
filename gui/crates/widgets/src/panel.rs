use crate::{
    style::{background, color},
    text::heading,
};
use gui_tokens::{color as token, radius, space};
use iced::{
    widget::{column, container, row, space as gap, Container},
    Border, Center, Element, Fill,
};
use std::f32::consts::PI;

const HEADER: f32 = 24.0;

/// A card. Size and padding are up to the caller.
pub fn panel<'a, M: 'a>(content: impl Into<Element<'a, M>>) -> Container<'a, M> {
    container(content).style(|_| container::Style {
        background: Some(background(PI, &[token::PANEL_TOP, token::PANEL_BOTTOM])),
        border: Border {
            color: color(token::PANEL_BORDER),
            width: 1.0,
            radius: radius::PANEL.into(),
        },
        ..Default::default()
    })
}

/// A panel with a heading, optional controls opposite to it, and centered content.
pub fn section<'a, M: 'a>(
    heading_text: &'a str,
    controls: impl Into<Element<'a, M>>,
    content: impl Into<Element<'a, M>>,
) -> Container<'a, M> {
    let header = row![heading(heading_text), gap::horizontal(), controls.into()]
        .height(HEADER)
        .align_y(Center);
    panel(column![header, container(content).center(Fill)].spacing(space::S))
        .padding([space::M, space::L])
}
