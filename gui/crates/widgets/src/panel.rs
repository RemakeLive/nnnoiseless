use crate::style::{background, color};
use gui_tokens::{color as token, radius};
use iced::{
    widget::{container, Container},
    Border, Element,
};
use std::f32::consts::PI;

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
