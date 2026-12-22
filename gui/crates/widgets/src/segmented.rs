use crate::{
    button::pill_style,
    style::{color, rounded},
    text::label,
};
use gui_tokens::{color as token, radius, size, space};
use iced::{
    widget::{button, container, row},
    Element,
};

/// One option of a [`segmented`] control. Without a message it is disabled.
pub struct Segment<'a, M> {
    pub label: &'a str,
    pub selected: bool,
    pub on_press: Option<M>,
}

/// A choice between a few options that are always visible.
pub fn segmented<'a, M: Clone + 'a>(
    segments: impl IntoIterator<Item = Segment<'a, M>>,
) -> Element<'a, M> {
    let segments = segments.into_iter().map(|s| {
        button(container(label(s.label)).center_y(size::CONTROL))
            .padding([0.0, space::M])
            .on_press_maybe(s.on_press)
            .style(move |_, status| pill_style(status, s.selected, None))
            .into()
    });
    container(row(segments))
        .style(|_| container::Style {
            background: Some(color(token::CONTROL).into()),
            border: rounded(radius::PILL),
            ..Default::default()
        })
        .into()
}
