use crate::style::{color, rounded};
use gui_tokens::{color as token, radius, size, space, text as scale};
use iced::{
    font::{Family, Weight},
    widget::{column, container, text, Text},
    Center, Element, Font,
};

pub(crate) const BOLD: Font = Font {
    weight: Weight::Bold,
    ..Font::MONOSPACE
};

pub fn title<'a>(content: &'a str) -> Text<'a> {
    text(content).size(scale::TITLE).font(Font {
        family: Family::SansSerif,
        weight: Weight::Black,
        ..Font::DEFAULT
    })
}

/// A control caption. Write it in uppercase.
pub fn label<'a>(content: impl text::IntoFragment<'a>) -> Text<'a> {
    text(content).size(scale::LABEL).font(BOLD).align_x(Center)
}

/// The name of a panel.
pub(crate) fn heading<'a>(content: &'a str) -> Text<'a> {
    text(content)
        .size(scale::LABEL)
        .font(BOLD)
        .color(color(token::TEXT_MUTED))
}

/// Secondary information.
pub fn meta<'a>(content: impl text::IntoFragment<'a>) -> Text<'a> {
    text(content)
        .size(scale::META)
        .font(Font::MONOSPACE)
        .color(color(token::TEXT_MUTED))
}

/// An exact, read-only value.
pub fn value_pill<'a, M: 'a>(content: impl text::IntoFragment<'a>) -> Element<'a, M> {
    container(text(content).size(scale::VALUE).font(BOLD))
        .center_x(86)
        .center_y(size::CONTROL)
        .style(|_| container::Style {
            background: Some(color(token::CONTROL).into()),
            border: rounded(radius::PILL),
            ..Default::default()
        })
        .into()
}

/// Any control with its caption underneath.
pub fn field<'a, M: 'a>(
    control: impl Into<Element<'a, M>>,
    caption: impl text::IntoFragment<'a>,
) -> Element<'a, M> {
    column![control.into(), label(caption)]
        .spacing(space::S)
        .align_x(Center)
        .into()
}
