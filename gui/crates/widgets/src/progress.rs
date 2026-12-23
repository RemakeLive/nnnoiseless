use crate::style::{background, color, rounded};
use gui_tokens::{color as token, gradient};
use iced::{
    widget::{container, progress_bar},
    Element,
};
use std::f32::consts::FRAC_PI_2;

const HEIGHT: f32 = 8.0;

/// A thin progress bar for a value in `0.0..=1.0`.
pub fn progress<'a, M: 'a>(value: f32, width: f32) -> Element<'a, M> {
    container(
        progress_bar(0.0..=1.0, value)
            .girth(HEIGHT)
            .style(|_| progress_bar::Style {
                background: color(token::CONTROL).into(),
                bar: background(FRAC_PI_2, &gradient::VALUE),
                border: rounded(HEIGHT / 2.0),
            }),
    )
    .width(width)
    .into()
}
