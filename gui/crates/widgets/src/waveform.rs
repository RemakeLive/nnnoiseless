use crate::{
    style::{canvas_gradient, color},
    text::BOLD,
};
use gui_tokens::{color as token, gradient, text as scale};
use iced::{
    alignment::Vertical,
    mouse,
    widget::{
        canvas::{Canvas, Frame, Geometry, Path, Program, Stroke, Text},
        text::Alignment,
    },
    Element, Fill, Point, Rectangle, Renderer, Size, Theme,
};

/// Heights follow `amplitude ^ 0.6`, so that quiet noise and speech are both visible.
const HEIGHT_EXPONENT: f32 = 0.6;

/// A labelled vertical line.
#[derive(Clone, Debug, PartialEq)]
pub struct Marker {
    /// Position in `0.0..=1.0`.
    pub at: f32,
    pub label: String,
}

/// A mirrored waveform from equally spaced columns in `0.0..=1.0`.
#[derive(Default)]
pub struct Waveform<'a> {
    /// Caption in the top left corner.
    pub label: &'a str,
    pub peaks: &'a [f32],
    pub rms: &'a [f32],
    /// Drawn dimmed behind the signal, for comparison.
    pub ghost: &'a [f32],
    pub markers: Vec<Marker>,
}

impl<'a> Waveform<'a> {
    pub fn view<M: 'a>(self) -> Element<'a, M> {
        Canvas::new(self).width(Fill).height(Fill).into()
    }
}

/// A closed shape mirrored around the horizontal center line.
fn envelope(columns: &[f32], size: Size, height: impl Fn(usize, f32) -> f32) -> Path {
    let mid = size.height / 2.0;
    let dx = size.width / (columns.len() - 1) as f32;
    let half = |i: usize| {
        // Keep silence visible as a thin line.
        (height(i, columns[i]).clamp(0.0, 1.0).powf(HEIGHT_EXPONENT) * mid).max(0.75)
    };
    Path::new(|p| {
        p.move_to(Point::new(0.0, mid - half(0)));
        for i in 1..columns.len() {
            p.line_to(Point::new(i as f32 * dx, mid - half(i)));
        }
        for i in (0..columns.len()).rev() {
            p.line_to(Point::new(i as f32 * dx, mid + half(i)));
        }
        p.close();
    })
}

impl<M> Program<M> for Waveform<'_> {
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
        let size = bounds.size();
        if self.ghost.len() > 1 {
            let path = envelope(self.ghost, size, |_, v| v);
            frame.fill(&path, color(token::CONTROL));
        }
        if self.peaks.len() > 1 && self.rms.len() == self.peaks.len() {
            let wave = canvas_gradient(Point::ORIGIN, Point::new(size.width, 0.0), &gradient::WAVE);
            frame.fill(&envelope(self.peaks, size, |_, v| v), wave);
            let light = |a| color(token::TEXT.alpha(a));
            let body = envelope(self.peaks, size, |i, v| (v + self.rms[i]) / 2.0);
            frame.fill(&body, light(0.18));
            frame.fill(&envelope(self.rms, size, |_, v| v * 0.4), light(0.3));
        }
        if !self.label.is_empty() {
            frame.fill_text(Text {
                content: self.label.into(),
                position: Point::new(12.0, 12.0),
                color: color(token::TEXT),
                size: scale::LABEL.into(),
                font: BOLD,
                ..Text::default()
            });
        }
        for marker in &self.markers {
            let x = marker.at.clamp(0.0, 1.0) * size.width;
            frame.fill_rectangle(
                Point::new(x.min(size.width - 1.0), 0.0),
                Size::new(1.0, size.height),
                color(token::TEXT),
            );
            // Flip the flag so that it stays inside near the right edge.
            let width = marker.label.chars().count() as f32 * 7.0 + 14.0;
            let left = if x + width > size.width { x - width } else { x };
            let flag = Path::rounded_rectangle(
                Point::new(left, 0.0),
                Size::new(width, 24.0),
                iced::border::bottom(10.0),
            );
            frame.fill(&flag, color(token::TEXT));
            frame.fill_text(Text {
                content: marker.label.clone(),
                position: Point::new(left + width / 2.0, 12.0),
                color: color(token::BACKGROUND),
                size: scale::LABEL.into(),
                font: BOLD,
                align_x: Alignment::Center,
                align_y: Vertical::Center,
                ..Text::default()
            });
        }
        if self.peaks.is_empty() {
            frame.stroke(
                &Path::line(
                    Point::new(0.0, size.height / 2.0),
                    Point::new(size.width, size.height / 2.0),
                ),
                Stroke::default()
                    .with_width(1.5)
                    .with_color(color(token::CONTROL)),
            );
        }
        vec![frame.into_geometry()]
    }
}
