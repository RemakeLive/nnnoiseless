use crate::{
    style::{color, rounded},
    text::BOLD,
};
use gui_tokens::{color as token, radius, space, text as scale};
use iced::{
    overlay::menu,
    widget::pick_list::{self, Handle, PickList},
    Border, Element,
};

/// A drop-down for options that do not need to be visible at once.
pub fn select<'a, T, M>(
    options: &'a [T],
    selected: T,
    width: f32,
    on_select: impl Fn(T) -> M + 'a,
) -> Element<'a, M>
where
    T: ToString + PartialEq + Clone + 'a,
    M: Clone + 'a,
{
    PickList::new(options, Some(selected), on_select)
        .width(width)
        .padding([7.0, space::M])
        .text_size(scale::VALUE)
        .font(BOLD)
        .handle(Handle::Arrow { size: None })
        .style(|_, status| pick_list::Style {
            text_color: color(token::TEXT),
            placeholder_color: color(token::TEXT_DISABLED),
            handle_color: color(token::TEXT_MUTED),
            background: color(match status {
                pick_list::Status::Active => token::CONTROL,
                _ => token::CONTROL_ACTIVE,
            })
            .into(),
            border: rounded(radius::PILL),
        })
        .menu_style(|_| menu::Style {
            background: color(token::CONTROL).into(),
            border: Border {
                color: color(token::CONTROL_ACTIVE),
                width: 1.0,
                radius: radius::PANEL.into(),
            },
            text_color: color(token::TEXT),
            selected_text_color: color(token::TEXT),
            selected_background: color(token::CONTROL_ACTIVE).into(),
            shadow: Default::default(),
        })
        .into()
}
