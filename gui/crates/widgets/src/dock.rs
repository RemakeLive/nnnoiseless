use crate::{
    icon::{icon_button, Icon},
    style::color,
    text::label,
};
use gui_tokens::{color as token, space};
use iced::{
    mouse,
    widget::{
        canvas::{Canvas, Frame, Geometry, Path, Program, Stroke},
        container, row, stack,
    },
    Center, Element, Fill, Point, Rectangle, Renderer, Theme,
};

const SLANT: f32 = 24.0;
const HEIGHT: f32 = 48.0;

/// The tab that rises from the bottom edge of a panel.
struct Notch;

impl<M> Program<M> for Notch {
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
        let (w, h) = (bounds.width, bounds.height);
        let edge = Path::new(|p| {
            p.move_to(Point::new(0.0, h));
            p.arc_to(Point::new(SLANT, 0.5), Point::new(w - SLANT, 0.5), 8.0);
            p.arc_to(Point::new(w - SLANT, 0.5), Point::new(w, h), 8.0);
            p.line_to(Point::new(w, h));
        });
        frame.fill(&edge, color(token::BACKGROUND));
        frame.stroke(
            &edge,
            Stroke::default().with_color(color(token::PANEL_BORDER)),
        );
        vec![frame.into_geometry()]
    }
}

/// Actions on the content of a panel. Place it at the panel's bottom center.
pub fn dock<'a, M: Clone + 'a>(
    actions: impl IntoIterator<Item = (Icon, &'a str, Option<M>)>,
) -> Element<'a, M> {
    let actions = actions.into_iter().map(|(icon, caption, message)| {
        row![icon_button(icon, message), label(caption)]
            .spacing(space::S)
            .align_y(Center)
            .into()
    });
    let content = container(row(actions).spacing(space::L))
        .padding([0.0, SLANT + space::L])
        .center_y(HEIGHT);
    // The row sets the size; the shape is drawn underneath it.
    stack![content]
        .push_under(Canvas::new(Notch).width(Fill).height(Fill))
        .into()
}
