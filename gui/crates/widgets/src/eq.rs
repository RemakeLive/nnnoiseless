use crate::{
    drag::{Axis, Behavior, Drag},
    style::{canvas_gradient, color},
    text::BOLD,
};
use gui_tokens::{color as token, gradient, text as scale};
use iced::{
    alignment::Vertical,
    mouse::{self, Button},
    widget::{
        canvas::{Canvas, Event, Frame, Geometry, LineJoin, Path, Program, Stroke, Style, Text},
        text::Alignment,
        Action,
    },
    Element, Fill, Point, Rectangle, Renderer, Size, Theme,
};

const AXIS_HEIGHT: f32 = 18.0;
const HANDLE: f32 = 6.0;
const STEP: f32 = 1.0 / 48.0;

/// One adjustable point of an [`EqCurve`].
pub struct EqBand<'a> {
    /// Horizontal position in `0.0..=1.0`.
    pub at: f32,
    /// Vertical position in `0.0..=1.0`, where one half is flat.
    pub value: f32,
    pub label: &'a str,
}

/// A frequency response with a handle per band.
///
/// Dragging anywhere moves the nearest band. A double click makes it flat.
pub struct EqCurve<'a> {
    pub bands: Vec<EqBand<'a>>,
    /// Equally spaced heights of the resulting response, in `0.0..=1.0`.
    pub response: Vec<f32>,
    pub enabled: bool,
}

struct Editor<'a, M> {
    curve: EqCurve<'a>,
    on_change: Box<dyn Fn(usize, f32) -> M + 'a>,
}

#[derive(Default)]
struct State {
    drag: Drag,
    band: usize,
    hovered: Option<usize>,
}

impl<'a> EqCurve<'a> {
    pub fn view<M: 'a>(self, on_change: impl Fn(usize, f32) -> M + 'a) -> Element<'a, M> {
        Canvas::new(Editor {
            curve: self,
            on_change: Box::new(on_change),
        })
        .width(Fill)
        .height(Fill)
        .into()
    }

    fn nearest(&self, at: f32) -> Option<usize> {
        let distance = |i: &usize| (self.bands[*i].at - at).abs();
        (0..self.bands.len()).min_by(|a, b| distance(a).total_cmp(&distance(b)))
    }
}

impl<M> Program<M> for Editor<'_, M> {
    type State = State;

    fn update(
        &self,
        state: &mut State,
        event: &Event,
        bounds: Rectangle,
        cursor: mouse::Cursor,
    ) -> Option<Action<M>> {
        if !self.curve.enabled {
            *state = State::default();
            return None;
        }
        let hovered = cursor
            .position_in(bounds)
            .and_then(|p| self.curve.nearest(p.x / bounds.width));
        let hover_changed = state.hovered != hovered;
        state.hovered = hovered;
        let picks = matches!(
            event,
            Event::Mouse(
                mouse::Event::ButtonPressed(Button::Left) | mouse::Event::WheelScrolled { .. }
            )
        );
        if picks && !state.drag.is_active() {
            let at = cursor.position_in(bounds)?.x / bounds.width;
            state.band = self.curve.nearest(at)?;
        }
        let band = state.band;
        let behavior = Behavior {
            axis: Axis::Vertical,
            travel: bounds.height - AXIS_HEIGHT,
            value: self.curve.bands.get(band)?.value,
            default: 0.5,
            step: STEP,
        };
        let change = |value| (self.on_change)(band, value);
        state
            .drag
            .update(event, bounds, cursor, behavior, &change)
            .or_else(|| hover_changed.then(Action::request_redraw))
    }

    fn draw(
        &self,
        state: &State,
        renderer: &Renderer,
        _: &Theme,
        bounds: Rectangle,
        cursor: mouse::Cursor,
    ) -> Vec<Geometry> {
        let mut frame = Frame::new(renderer, bounds.size());
        let (width, height) = (bounds.width, bounds.height - AXIS_HEIGHT);
        let at = |x: f32, v: f32| Point::new(x * width, (1.0 - v.clamp(0.0, 1.0)) * height);
        let enabled = self.curve.enabled;
        let grid = |v: f32, alpha: f32| {
            (
                Path::line(at(0.0, v), at(1.0, v)),
                Stroke::default().with_color(color(token::CONTROL.alpha(alpha))),
            )
        };
        for (v, alpha) in [(0.25, 0.5), (0.5, 1.0), (0.75, 0.5)] {
            let (path, stroke) = grid(v, alpha);
            frame.stroke(&path, stroke);
        }
        if enabled && self.curve.response.len() > 1 {
            let last = (self.curve.response.len() - 1) as f32;
            let points = || {
                self.curve
                    .response
                    .iter()
                    .enumerate()
                    .map(|(i, &v)| at(i as f32 / last, v))
            };
            let line = Path::new(|p| {
                for (i, point) in points().enumerate() {
                    if i == 0 {
                        p.move_to(point);
                    } else {
                        p.line_to(point);
                    }
                }
            });
            let area = Path::new(|p| {
                p.move_to(at(0.0, 0.5));
                points().for_each(|point| p.line_to(point));
                p.line_to(at(1.0, 0.5));
                p.close();
            });
            let (from, to) = (Point::ORIGIN, Point::new(width, 0.0));
            let soft = gradient::VALUE.map(|c| c.alpha(0.2));
            frame.fill(&area, canvas_gradient(from, to, &soft));
            frame.stroke(
                &line,
                Stroke {
                    style: Style::Gradient(canvas_gradient(from, to, &gradient::VALUE).into()),
                    width: 2.5,
                    line_join: LineJoin::Round,
                    ..Stroke::default()
                },
            );
        }
        let hovered = cursor
            .position_in(bounds)
            .and_then(|p| self.curve.nearest(p.x / width));
        for (i, band) in self.curve.bands.iter().enumerate() {
            let active = if state.drag.is_active() {
                state.band == i
            } else {
                hovered == Some(i)
            };
            let handle = at(band.at, band.value);
            if enabled {
                let radius = if active { HANDLE + 2.0 } else { HANDLE };
                frame.fill(&Path::circle(handle, radius), color(token::TEXT));
                frame.fill(
                    &Path::circle(handle, radius - 2.5),
                    color(gradient::sample(&gradient::VALUE, band.at)),
                );
            } else {
                frame.fill_rectangle(
                    Point::new(handle.x - 2.0, handle.y - 2.0),
                    Size::new(4.0, 4.0),
                    color(token::TEXT_DISABLED),
                );
            }
            frame.fill_text(Text {
                content: band.label.into(),
                position: Point::new(handle.x, height + AXIS_HEIGHT / 2.0 + 2.0),
                color: color(if enabled && active {
                    token::TEXT
                } else {
                    token::TEXT_MUTED
                }),
                size: scale::META.into(),
                font: BOLD,
                align_x: Alignment::Center,
                align_y: Vertical::Center,
                ..Text::default()
            });
        }
        vec![frame.into_geometry()]
    }

    fn mouse_interaction(
        &self,
        state: &State,
        bounds: Rectangle,
        cursor: mouse::Cursor,
    ) -> mouse::Interaction {
        if self.curve.enabled {
            state.drag.interaction(bounds, cursor)
        } else {
            mouse::Interaction::default()
        }
    }
}
