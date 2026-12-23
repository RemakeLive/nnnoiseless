//! Pointer interaction shared by knobs and faders.

use iced::{
    advanced::mouse::{click, Click},
    mouse::{self, Button, ScrollDelta},
    widget::{canvas::Event, Action},
    Point, Rectangle,
};

const PIXELS_PER_SCROLL_STEP: f32 = 20.0;

#[derive(Clone, Copy)]
pub(crate) enum Axis {
    /// Up increases the value.
    Vertical,
    /// Right increases the value.
    Horizontal,
}

/// How a control turns pointer movement into a normalized value.
#[derive(Clone, Copy)]
pub(crate) struct Behavior {
    pub axis: Axis,
    /// Distance that covers the whole range.
    pub travel: f32,
    pub value: f32,
    pub default: f32,
    pub step: f32,
}

#[derive(Default)]
pub(crate) struct Drag {
    /// Pointer position and value when the drag began.
    origin: Option<(Point, f32)>,
    last_click: Option<Click>,
    scrolled: f32,
}

impl Drag {
    pub fn is_active(&self) -> bool {
        self.origin.is_some()
    }

    pub fn update<M>(
        &mut self,
        event: &Event,
        bounds: Rectangle,
        cursor: mouse::Cursor,
        behavior: Behavior,
        on_change: &dyn Fn(f32) -> M,
    ) -> Option<Action<M>> {
        let Event::Mouse(event) = event else {
            return None;
        };
        let publish = |value: f32| Action::publish(on_change(value.clamp(0.0, 1.0))).and_capture();
        match *event {
            mouse::Event::ButtonPressed(Button::Left) => {
                let position = cursor.position_over(bounds)?;
                let click = Click::new(position, Button::Left, self.last_click);
                self.last_click = Some(click);
                if click.kind() == click::Kind::Double {
                    self.origin = None;
                    return Some(publish(behavior.default));
                }
                self.origin = Some((position, behavior.value));
                Some(Action::capture())
            }
            mouse::Event::ButtonReleased(Button::Left) => {
                self.origin.take().map(|_| Action::capture())
            }
            mouse::Event::CursorMoved { position } => {
                let (start, value) = self.origin?;
                let moved = match behavior.axis {
                    Axis::Vertical => start.y - position.y,
                    Axis::Horizontal => position.x - start.x,
                };
                Some(publish(value + moved / behavior.travel))
            }
            mouse::Event::WheelScrolled { .. } if self.is_active() => Some(Action::capture()),
            mouse::Event::WheelScrolled { delta } if cursor.is_over(bounds) => {
                self.scrolled += match delta {
                    ScrollDelta::Lines { y, .. } => y,
                    ScrollDelta::Pixels { y, .. } => y / PIXELS_PER_SCROLL_STEP,
                };
                // Touchpads send fractions of a step. Keep the remainder.
                let steps = self.scrolled.trunc();
                self.scrolled -= steps;
                Some(if steps == 0.0 {
                    Action::capture()
                } else {
                    publish(behavior.value + steps * behavior.step)
                })
            }
            _ => None,
        }
    }

    pub fn interaction(&self, bounds: Rectangle, cursor: mouse::Cursor) -> mouse::Interaction {
        if self.is_active() {
            mouse::Interaction::Grabbing
        } else if cursor.is_over(bounds) {
            mouse::Interaction::Grab
        } else {
            mouse::Interaction::default()
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    const BOUNDS: Rectangle = Rectangle {
        x: 0.0,
        y: 0.0,
        width: 100.0,
        height: 100.0,
    };

    fn send(drag: &mut Drag, event: mouse::Event, at: Point, value: f32) -> Option<f32> {
        let behavior = Behavior {
            axis: Axis::Vertical,
            travel: 200.0,
            value,
            default: 0.25,
            step: 0.1,
        };
        drag.update(
            &Event::Mouse(event),
            BOUNDS,
            mouse::Cursor::Available(at),
            behavior,
            &|v| v,
        )
        .and_then(|action| action.into_inner().0)
    }

    #[test]
    fn wheel_does_not_change_value_during_drag() {
        let mut d = Drag::default();
        let at = Point::new(50.0, 50.0);
        let press = mouse::Event::ButtonPressed(Button::Left);
        let scroll = mouse::Event::WheelScrolled {
            delta: ScrollDelta::Lines { x: 0.0, y: 1.0 },
        };
        send(&mut d, press, at, 0.5);
        assert_eq!(send(&mut d, scroll, at, 0.5), None);
        send(&mut d, mouse::Event::ButtonReleased(Button::Left), at, 0.5);
        assert_eq!(send(&mut d, scroll, at, 0.5), Some(0.6));
    }

    #[test]
    fn dragging_continues_outside_the_control_and_clamps() {
        let mut d = Drag::default();
        let start = Point::new(50.0, 50.0);
        let press = mouse::Event::ButtonPressed(Button::Left);
        let to = |y| mouse::Event::CursorMoved {
            position: Point::new(50.0, y),
        };
        assert_eq!(send(&mut d, press, start, 0.5), None);
        assert_eq!(send(&mut d, to(10.0), start, 0.5), Some(0.7));
        assert_eq!(send(&mut d, to(-500.0), start, 0.7), Some(1.0));
        send(
            &mut d,
            mouse::Event::ButtonReleased(Button::Left),
            start,
            1.0,
        );
        assert_eq!(send(&mut d, to(0.0), start, 1.0), None);
    }

    #[test]
    fn double_click_restores_the_default() {
        let mut d = Drag::default();
        let at = Point::new(50.0, 50.0);
        let press = mouse::Event::ButtonPressed(Button::Left);
        send(&mut d, press, at, 0.9);
        assert_eq!(send(&mut d, press, at, 0.9), Some(0.25));
    }

    #[test]
    fn small_scrolls_accumulate_into_whole_steps() {
        let mut d = Drag::default();
        let at = Point::new(50.0, 50.0);
        let scroll = mouse::Event::WheelScrolled {
            delta: ScrollDelta::Pixels { x: 0.0, y: 10.0 },
        };
        assert_eq!(send(&mut d, scroll, at, 0.5), None);
        assert_eq!(send(&mut d, scroll, at, 0.5), Some(0.6));
        assert_eq!(send(&mut d, scroll, Point::new(500.0, 0.0), 0.5), None);
    }
}
