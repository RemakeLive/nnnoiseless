use crate::{
    style::{color, rounded},
    text::BOLD,
};
use gui_tokens::{color as token, radius, size, space, text as scale};
use iced::{
    overlay::menu,
    widget::{
        container,
        pick_list::{self, Handle, PickList},
        text,
    },
    Border, Element,
};

/// An option with its text cut to fit on one line.
#[derive(Clone, PartialEq)]
struct Choice<T> {
    value: T,
    text: String,
}

impl<T> Choice<T> {
    fn new(value: T, text: String, width: f32) -> Self {
        // Advance of a monospaced character, and room for padding and arrow.
        let fits = ((width - 2.0 * space::M - 20.0) / (scale::VALUE * 0.62)) as usize;
        Self {
            value,
            text: ellipsis(text, fits),
        }
    }
}

impl<T> std::fmt::Display for Choice<T> {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(&self.text)
    }
}

fn ellipsis(text: String, max: usize) -> String {
    if text.chars().count() <= max {
        return text;
    }
    let keep = max.saturating_sub(3);
    let prefix = keep.div_ceil(2);
    let suffix = keep / 2;
    let start: String = text.chars().take(prefix).collect();
    let end: String = text.chars().skip(text.chars().count() - suffix).collect();
    format!("{start}...{end}")
}

/// The look of a [`select`] whose value cannot change right now.
pub fn select_locked<'a, M: 'a>(value: impl ToString, width: f32) -> Element<'a, M> {
    let choice = Choice::new((), value.to_string(), width);
    let text = text(choice.text)
        .size(scale::VALUE)
        .font(BOLD)
        .color(color(token::TEXT_MUTED));
    container(text)
        .width(width)
        .center_y(size::CONTROL)
        .padding([0.0, space::M])
        .style(|_| container::Style {
            background: Some(color(token::CONTROL).into()),
            border: rounded(radius::PILL),
            ..Default::default()
        })
        .into()
}

/// A drop-down for options that do not need to be visible at once.
pub fn select<'a, T, M>(
    options: &[T],
    selected: Option<T>,
    width: f32,
    on_select: impl Fn(T) -> M + 'a,
) -> Element<'a, M>
where
    T: ToString + PartialEq + Clone + 'a,
    M: Clone + 'a,
{
    let choice = |value: &T| Choice::new(value.clone(), value.to_string(), width);
    let mut choices: Vec<_> = options.iter().map(choice).collect();
    let has_collision = choices.iter().enumerate().any(|(i, c)| {
        choices[..i]
            .iter()
            .any(|other| other.text == c.text && other.value != c.value)
    });
    if has_collision {
        for (i, c) in choices.iter_mut().enumerate() {
            let prefix = format!("{}: ", i + 1);
            let fits = ((width - 2.0 * space::M - 20.0) / (scale::VALUE * 0.62)) as usize;
            c.text = format!(
                "{prefix}{}",
                ellipsis(c.value.to_string(), fits.saturating_sub(prefix.len()))
            );
        }
    }
    let chosen = selected
        .as_ref()
        .and_then(|value| choices.iter().find(|c| &c.value == value).cloned())
        .or_else(|| selected.as_ref().map(choice));
    let picker = PickList::new(choices, chosen, move |c: Choice<T>| on_select(c.value))
        .width(width)
        .placeholder("None")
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
        });
    if has_collision {
        let details = options
            .iter()
            .enumerate()
            .map(|(i, value)| format!("{}: {}", i + 1, value.to_string()))
            .collect::<Vec<_>>()
            .join("\n");
        iced::widget::tooltip(
            picker,
            text(details),
            iced::widget::tooltip::Position::Bottom,
        )
        .into()
    } else {
        picker.into()
    }
}

#[cfg(test)]
mod tests {
    use super::ellipsis;

    #[test]
    fn long_names_are_cut_by_characters() {
        assert_eq!(ellipsis("short".into(), 5), "short");
        assert_eq!(ellipsis("Micrófono interno".into(), 12), "Micró...erno");
        assert_ne!(
            ellipsis("USB Audio Interface Microphone 1".into(), 24),
            ellipsis("USB Audio Interface Microphone 2".into(), 24)
        );
    }
}
