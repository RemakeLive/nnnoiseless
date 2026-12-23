use gui_tokens::{color as token, Rgba};
use iced::{border, gradient, widget::canvas, Background, Border, Color, Point, Theme};

/// Converts a design token to an iced color.
pub fn color(c: Rgba) -> Color {
    Color::from_rgba8(c.r, c.g, c.b, c.a)
}

/// The base theme, for anything the components do not style themselves.
pub fn theme() -> Theme {
    Theme::custom(
        "nnnoiseless",
        iced::theme::Palette {
            background: color(token::BACKGROUND),
            text: color(token::TEXT),
            primary: color(gui_tokens::gradient::VALUE[2]),
            success: color(gui_tokens::gradient::VALUE[0]),
            warning: color(gui_tokens::gradient::VALUE[1]),
            danger: color(gui_tokens::gradient::VALUE[2]),
        },
    )
}

fn stops(colors: &[Rgba]) -> impl Iterator<Item = (f32, Color)> + '_ {
    let last = (colors.len() - 1) as f32;
    colors
        .iter()
        .enumerate()
        .map(move |(i, &c)| (i as f32 / last, color(c)))
}

/// A background gradient. An angle of pi runs down and half pi runs right.
pub(crate) fn background(angle: f32, colors: &[Rgba]) -> Background {
    stops(colors)
        .fold(gradient::Linear::new(angle), |g, (at, c)| g.add_stop(at, c))
        .into()
}

pub(crate) fn canvas_gradient(from: Point, to: Point, colors: &[Rgba]) -> canvas::gradient::Linear {
    stops(colors).fold(canvas::gradient::Linear::new(from, to), |g, (at, c)| {
        g.add_stop(at, c)
    })
}

pub(crate) fn rounded(radius: f32) -> Border {
    border::rounded(radius)
}
