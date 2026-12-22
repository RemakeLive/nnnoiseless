use crate::{
    drag::{Axis, Behavior, Drag},
    style::color,
};
use gui_tokens::{color as token, gradient};
use iced::{
    mouse,
    widget::{
        canvas::{Canvas, Event, Frame, Geometry, Path, Program, Stroke},
        Action,
    },
    Element, Fill, Point, Rectangle, Renderer, Size, Theme,
};

const HEIGHT: f32 = 40.0;
const PITCH: f32 = 7.0;
const TICK: Size = Size::new(2.0, 12.0);
const THUMB: Size = Size::new(12.0, 38.0);

/// Two rows of level ticks with a gain fader on top.
pub struct Meter {
    /// Level of each row in `0.0..=1.0`.
    pub levels: [f32; 2],
    /// Fader position in `0.0..=1.0`.
    pub value: f32,
    pub default: f32,
    pub step: f32,
}

struct Fader<'a, M> {
    meter: Meter,
    on_change: Box<dyn Fn(f32) -> M + 'a>,
}

impl Meter {
    pub fn view<'a, M: 'a>(self, on_change: impl Fn(f32) -> M + 'a) -> Element<'a, M> {
        Canvas::new(Fader {
            meter: self,
            on_change: Box::new(on_change),
        })
        .width(Fill)
        .height(HEIGHT)
        .into()
    }
}

impl<M> Program<M> for Fader<'_, M> {
    type State = Drag;

    fn update(
        &self,
        state: &mut Drag,
        event: &Event,
        bounds: Rectangle,
        cursor: mouse::Cursor,
    ) -> Option<Action<M>> {
        let behavior = Behavior {
            axis: Axis::Horizontal,
            travel: (bounds.width - THUMB.width).max(1.0),
            value: self.meter.value,
            default: self.meter.default,
            step: self.meter.step,
        };
        state.update(event, bounds, cursor, behavior, &self.on_change)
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
        let count = (bounds.width / PITCH) as usize;
        for (row, level) in self.meter.levels.into_iter().enumerate() {
            let y = HEIGHT / 2.0 + if row == 0 { -TICK.height - 3.0 } else { 3.0 };
            for i in 0..count {
                let at = i as f32 / count.max(2).saturating_sub(1) as f32;
                let ink = if level > 0.0 && at <= level {
                    gradient::sample(&gradient::VALUE, at)
                } else {
                    token::CONTROL
                };
                frame.fill_rectangle(Point::new(i as f32 * PITCH, y), TICK, color(ink));
            }
        }
        let x = self.meter.value.clamp(0.0, 1.0) * (bounds.width - THUMB.width);
        let thumb = Path::rounded_rectangle(
            Point::new(x + 1.0, (HEIGHT - THUMB.height) / 2.0 + 1.0),
            Size::new(THUMB.width - 2.0, THUMB.height - 2.0),
            4.0.into(),
        );
        frame.fill(&thumb, color(token::BACKGROUND));
        frame.stroke(
            &thumb,
            Stroke::default()
                .with_width(2.0)
                .with_color(color(token::TEXT)),
        );
        vec![frame.into_geometry()]
    }

    fn mouse_interaction(
        &self,
        state: &Drag,
        bounds: Rectangle,
        cursor: mouse::Cursor,
    ) -> mouse::Interaction {
        state.interaction(bounds, cursor)
    }
}
