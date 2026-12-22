use crate::{style::color, text::label};
use gui_tokens::{color as token, size, space};
use iced::{
    mouse,
    widget::{
        button,
        canvas::{Canvas, Frame, Geometry, LineCap, LineJoin, Path, Program, Stroke},
        container, row,
    },
    Element, Point, Rectangle, Renderer, Theme,
};

/// Icons are drawn as strokes, so they need no font or image.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Icon {
    Load,
    Save,
    Live,
    Run,
    Stop,
    Close,
    Refresh,
    Cable,
}

struct Glyph {
    icon: Icon,
    enabled: bool,
}

impl<M> Program<M> for Glyph {
    type State = ();

    fn draw(
        &self,
        _: &(),
        renderer: &Renderer,
        _: &Theme,
        bounds: Rectangle,
        _: mouse::Cursor,
    ) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let center = frame.center();
        // Icons are designed on a 14 px grid around the center.
        let at = |x: f32, y: f32| Point::new(center.x + x, center.y + y);
        let ink = color(if self.enabled {
            token::TEXT
        } else {
            token::TEXT_DISABLED
        });
        let path = Path::new(|p| {
            let mut line = |points: &[(f32, f32)]| {
                p.move_to(at(points[0].0, points[0].1));
                for &(x, y) in &points[1..] {
                    p.line_to(at(x, y));
                }
            };
            match self.icon {
                Icon::Load => {
                    line(&[(0.0, -7.0), (0.0, 2.0)]);
                    line(&[(-4.0, -2.0), (0.0, 2.0), (4.0, -2.0)]);
                    line(&[(-6.0, 6.0), (6.0, 6.0)]);
                }
                Icon::Save => {
                    line(&[(0.0, 2.0), (0.0, -7.0)]);
                    line(&[(-4.0, -3.0), (0.0, -7.0), (4.0, -3.0)]);
                    line(&[(-6.0, 6.0), (6.0, 6.0)]);
                }
                Icon::Live => {
                    // A microphone: capsule, cradle and stand.
                    line(&[
                        (-2.5, -5.0),
                        (0.0, -7.0),
                        (2.5, -5.0),
                        (2.5, 0.0),
                        (0.0, 2.0),
                        (-2.5, 0.0),
                        (-2.5, -5.0),
                    ]);
                    line(&[(-5.5, 0.0), (-4.0, 3.5), (0.0, 5.0), (4.0, 3.5), (5.5, 0.0)]);
                    line(&[(0.0, 5.0), (0.0, 7.5)]);
                }
                Icon::Run => line(&[(-3.0, -5.0), (5.0, 0.0), (-3.0, 5.0), (-3.0, -5.0)]),
                Icon::Stop => line(&[
                    (-4.0, -4.0),
                    (4.0, -4.0),
                    (4.0, 4.0),
                    (-4.0, 4.0),
                    (-4.0, -4.0),
                ]),
                Icon::Refresh => {
                    // Most of a circle, clockwise, ending in an arrow head.
                    let turn: Vec<_> = (0..=20)
                        .map(|i| (20.0 + 14.0 * i as f32).to_radians())
                        .map(|a| (5.5 * a.cos(), 5.5 * a.sin()))
                        .collect();
                    line(&turn);
                    line(&[(5.5, -7.0), (5.0, -2.7), (0.8, -3.2)]);
                }
                Icon::Cable => {
                    // A plug: two prongs, the body and its lead.
                    line(&[(-2.5, -7.0), (-2.5, -3.0)]);
                    line(&[(2.5, -7.0), (2.5, -3.0)]);
                    line(&[
                        (-5.0, -3.0),
                        (5.0, -3.0),
                        (5.0, 0.0),
                        (2.5, 3.0),
                        (-2.5, 3.0),
                        (-5.0, 0.0),
                        (-5.0, -3.0),
                    ]);
                    line(&[(0.0, 3.0), (0.0, 7.0)]);
                }
                Icon::Close => {
                    line(&[(-5.0, -5.0), (5.0, 5.0)]);
                    line(&[(5.0, -5.0), (-5.0, 5.0)]);
                }
            }
        });
        let stroke = Stroke {
            line_cap: LineCap::Round,
            line_join: LineJoin::Round,
            ..Stroke::default().with_width(1.8).with_color(ink)
        };
        frame.stroke(&path, stroke);
        vec![frame.into_geometry()]
    }
}

/// An icon and its caption as a single button.
pub(crate) fn labelled_icon<'a, M: Clone + 'a>(
    icon: Icon,
    caption: &'a str,
    on_press: Option<M>,
) -> Element<'a, M> {
    let enabled = on_press.is_some();
    let glyph = Canvas::new(Glyph { icon, enabled })
        .width(size::ICON)
        .height(size::ICON);
    let circle = container(glyph).style(|_| container::Style {
        background: Some(color(token::CONTROL).into()),
        border: crate::style::rounded(size::ICON / 2.0),
        ..Default::default()
    });
    let content = row![circle, label(caption)]
        .spacing(space::S)
        .align_y(iced::Center);
    button(content)
        .padding(iced::Padding::ZERO.right(space::M))
        .on_press_maybe(on_press)
        .style(|_, status| button::Style {
            border: crate::style::rounded(size::ICON / 2.0),
            ..crate::button::pill_style(status, false, None)
        })
        .into()
}

/// A round button. Pair it with a caption, for example through [`crate::field`].
pub fn icon_button<'a, M: Clone + 'a>(icon: Icon, on_press: Option<M>) -> Element<'a, M> {
    let glyph = Glyph {
        icon,
        enabled: on_press.is_some(),
    };
    button(Canvas::new(glyph).width(size::ICON).height(size::ICON))
        .padding(0)
        .on_press_maybe(on_press)
        .style(|_, status| button::Style {
            border: crate::style::rounded(size::ICON / 2.0),
            ..crate::button::pill_style(status, false, Some(color(token::CONTROL).into()))
        })
        .into()
}
