use crate::{
    drag::{Axis, Behavior, Drag},
    style::{canvas_gradient, color},
    text::{label, value_pill},
};
use gui_tokens::{color as token, gradient, size, space};
use iced::{
    mouse,
    widget::{
        canvas::{
            path::Arc, stroke, Canvas, Event, Frame, Geometry, LineCap, Path, Program, Stroke,
        },
        column, container, row, stack, Action,
    },
    Center, Element, Point, Radians, Rectangle, Renderer, Theme,
};

/// Bottom left, clockwise over the top to the bottom right.
const START: f32 = 144.0;
const SWEEP: f32 = 252.0;
const TRAVEL: f32 = 200.0;
/// The arc is open at the bottom, so the control is shorter than a full circle.
const HEIGHT_RATIO: f32 = 0.87;

/// A rotary control over a normalized range.
pub struct Knob<'a> {
    pub label: &'a str,
    /// The value as text, with its unit.
    pub display: String,
    /// Position in `0.0..=1.0`.
    pub value: f32,
    /// Where a double click returns to.
    pub default: f32,
    /// How far one scroll step moves.
    pub step: f32,
    /// Whether it has an effect. If not, it is dimmed and ignores the pointer.
    pub enabled: bool,
}

struct Dial<'a, M> {
    behavior: Behavior,
    enabled: bool,
    on_change: Box<dyn Fn(f32) -> M + 'a>,
}

impl<M> Program<M> for Dial<'_, M> {
    type State = Drag;

    fn update(
        &self,
        state: &mut Drag,
        event: &Event,
        bounds: Rectangle,
        cursor: mouse::Cursor,
    ) -> Option<Action<M>> {
        if !self.enabled {
            *state = Drag::default();
            return None;
        }
        state.update(event, bounds, cursor, self.behavior, &self.on_change)
    }

    fn draw(
        &self,
        _: &Drag,
        renderer: &Renderer,
        _: &Theme,
        bounds: Rectangle,
        _: mouse::Cursor,
    ) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let center = Point::new(bounds.width / 2.0, bounds.width / 2.0);
        let radius = (bounds.width - size::KNOB_STROKE) / 2.0;
        let arc = |fraction: f32| {
            Path::new(|p| {
                p.arc(Arc {
                    center,
                    radius,
                    start_angle: Radians(START.to_radians()),
                    end_angle: Radians((START + SWEEP * fraction).to_radians()),
                })
            })
        };
        let pen = |style: stroke::Style| Stroke {
            style,
            width: size::KNOB_STROKE,
            line_cap: LineCap::Round,
            ..Stroke::default()
        };
        frame.stroke(&arc(1.0), pen(color(token::CONTROL).into()));
        if self.enabled && self.behavior.value > 0.001 {
            let fill = canvas_gradient(
                Point::new(center.x, center.y - radius),
                Point::new(center.x, center.y + radius),
                &gradient::VALUE,
            );
            frame.stroke(
                &arc(self.behavior.value),
                pen(stroke::Style::Gradient(fill.into())),
            );
        }
        vec![frame.into_geometry()]
    }

    fn mouse_interaction(
        &self,
        state: &Drag,
        bounds: Rectangle,
        cursor: mouse::Cursor,
    ) -> mouse::Interaction {
        if self.enabled {
            state.interaction(bounds, cursor)
        } else {
            mouse::Interaction::default()
        }
    }
}

fn ink(enabled: bool) -> iced::Color {
    color(if enabled {
        token::TEXT
    } else {
        token::TEXT_DISABLED
    })
}

fn dial<'a, M: 'a>(
    knob: &Knob<'a>,
    diameter: f32,
    on_change: impl Fn(f32) -> M + 'a,
) -> Element<'a, M> {
    Canvas::new(Dial {
        behavior: Behavior {
            axis: Axis::Vertical,
            travel: TRAVEL,
            value: knob.value.clamp(0.0, 1.0),
            default: knob.default,
            step: knob.step,
        },
        enabled: knob.enabled,
        on_change: Box::new(on_change),
    })
    .width(diameter)
    .height(diameter * HEIGHT_RATIO)
    .into()
}

/// Caption inside the dial, value underneath. For the main parameters.
pub fn knob_large<'a, M: 'a>(knob: Knob<'a>, on_change: impl Fn(f32) -> M + 'a) -> Element<'a, M> {
    let caption = container(label(knob.label).color(ink(knob.enabled)))
        .center_x(size::KNOB_L)
        .center_y(size::KNOB_L * HEIGHT_RATIO + 8.0);
    column![
        stack![dial(&knob, size::KNOB_L, on_change), caption],
        value_pill(knob.display),
    ]
    .align_x(Center)
    .into()
}

/// Value and caption to the right of the dial. For secondary parameters.
pub fn knob_small<'a, M: 'a>(knob: Knob<'a>, on_change: impl Fn(f32) -> M + 'a) -> Element<'a, M> {
    row![
        dial(&knob, size::KNOB_S, on_change),
        column![
            value_pill(knob.display),
            label(knob.label).color(ink(knob.enabled))
        ]
        .spacing(space::S)
        .align_x(Center)
        .width(100),
    ]
    .spacing(space::S)
    .align_y(Center)
    .into()
}

/// A narrow vertical control for dense groups of independent parameters.
pub fn knob_compact<'a, M: 'a>(
    knob: Knob<'a>,
    on_change: impl Fn(f32) -> M + 'a,
) -> Element<'a, M> {
    column![
        dial(&knob, 40.0, on_change),
        value_pill(knob.display),
        label(knob.label).color(ink(knob.enabled)),
    ]
    .spacing(space::XS)
    .align_x(Center)
    .into()
}
