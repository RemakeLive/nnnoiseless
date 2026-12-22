use crate::{
    style::{background, color, rounded},
    text::label,
};
use gui_tokens::{color as token, gradient, radius, size, space};
use iced::{
    widget::{button, container},
    Background, Element,
};
use std::f32::consts::FRAC_PI_2;

/// Shared look of every pill: `active` fills it even when idle.
pub(crate) fn pill_style(
    status: button::Status,
    active: bool,
    idle: Option<Background>,
) -> button::Style {
    use button::Status::*;
    button::Style {
        background: match status {
            _ if active => Some(color(token::CONTROL_ACTIVE).into()),
            Hovered | Pressed => Some(color(token::CONTROL_ACTIVE).into()),
            Active | Disabled => idle,
        },
        text_color: color(if status == Disabled && !active {
            token::TEXT_DISABLED
        } else {
            token::TEXT
        }),
        border: rounded(radius::PILL),
        ..Default::default()
    }
}

/// A secondary action. Without a message it is disabled.
pub fn pill_button<'a, M: Clone + 'a>(caption: &'a str, on_press: Option<M>) -> Element<'a, M> {
    button(container(label(caption)).center_y(size::CONTROL))
        .padding([0.0, space::L])
        .on_press_maybe(on_press)
        .style(|_, status| pill_style(status, false, Some(color(token::CONTROL).into())))
        .into()
}

/// The main action of a view. Use only one per screen.
pub fn primary_button<'a, M: Clone + 'a>(caption: &'a str, on_press: Option<M>) -> Element<'a, M> {
    button(
        container(label(caption))
            .center_x(120)
            .center_y(size::CONTROL),
    )
    .padding(0)
    .on_press_maybe(on_press)
    .style(|_, status| {
        if status == button::Status::Disabled {
            return pill_style(status, false, Some(color(token::CONTROL).into()));
        }
        let stops = match status {
            button::Status::Active => gradient::VALUE,
            _ => gradient::VALUE.map(|c| c.mix(token::TEXT, 0.15)),
        };
        button::Style {
            background: Some(background(FRAC_PI_2, &stops)),
            text_color: color(token::TEXT),
            border: rounded(radius::PILL),
            ..Default::default()
        }
    })
    .into()
}
