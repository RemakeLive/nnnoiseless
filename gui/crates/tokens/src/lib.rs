//! Design tokens as plain data. See `gui/DESIGN.md` for where each value comes from.
//!
//! Nothing here knows about a GUI toolkit.

/// An sRGB color with 8-bit channels and a normalized alpha.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Rgba {
    pub r: u8,
    pub g: u8,
    pub b: u8,
    pub a: f32,
}

impl Rgba {
    pub const fn hex(rgb: u32) -> Self {
        Self {
            r: (rgb >> 16) as u8,
            g: (rgb >> 8) as u8,
            b: rgb as u8,
            a: 1.0,
        }
    }

    pub const fn alpha(self, a: f32) -> Self {
        Self { a, ..self }
    }

    /// Linear interpolation in sRGB space.
    pub fn mix(self, other: Self, t: f32) -> Self {
        let lerp = |a: u8, b: u8| (a as f32 + (b as f32 - a as f32) * t).round() as u8;
        Self {
            r: lerp(self.r, other.r),
            g: lerp(self.g, other.g),
            b: lerp(self.b, other.b),
            a: self.a + (other.a - self.a) * t,
        }
    }
}

pub mod color {
    use super::Rgba;

    pub const BACKGROUND: Rgba = Rgba::hex(0x1C1B29);
    pub const PANEL_TOP: Rgba = Rgba::hex(0x202334);
    pub const PANEL_BOTTOM: Rgba = Rgba::hex(0x251C2F);
    pub const PANEL_BORDER: Rgba = Rgba::hex(0x2D2C40);
    pub const CONTROL: Rgba = Rgba::hex(0x32324E);
    pub const CONTROL_ACTIVE: Rgba = Rgba::hex(0x494E6C);
    pub const TEXT: Rgba = Rgba::hex(0xFFFFFF);
    pub const TEXT_MUTED: Rgba = Rgba::hex(0xA3A3B8);
    pub const TEXT_DISABLED: Rgba = Rgba::hex(0x6B6B83);
    /// Dims the window behind a dialog.
    pub const SCRIM: Rgba = Rgba::hex(0x12111B).alpha(0.8);
}

/// Evenly spaced gradient stops.
pub mod gradient {
    use super::Rgba;

    /// Cool to intense.
    pub const VALUE: [Rgba; 3] = [
        Rgba::hex(0x69C1DC),
        Rgba::hex(0xAC70B0),
        Rgba::hex(0xD71C8C),
    ];
    /// The waveform, left to right.
    pub const WAVE: [Rgba; 7] = [
        Rgba::hex(0xEC43F5),
        Rgba::hex(0xD74FF7),
        Rgba::hex(0xCC80F7),
        Rgba::hex(0x7F75FB),
        Rgba::hex(0x617EFC),
        Rgba::hex(0x43C3F7),
        Rgba::hex(0x28F6FC),
    ];

    /// The color at `t` (clamped to `0..=1`) along evenly spaced stops.
    pub fn sample(stops: &[Rgba], t: f32) -> Rgba {
        let at = t.clamp(0.0, 1.0) * (stops.len() - 1) as f32;
        let i = (at as usize).min(stops.len().saturating_sub(2));
        stops[i].mix(stops[(i + 1).min(stops.len() - 1)], at - i as f32)
    }
}

pub mod space {
    pub const XS: f32 = 4.0;
    pub const S: f32 = 8.0;
    pub const M: f32 = 12.0;
    pub const L: f32 = 20.0;
    pub const XL: f32 = 28.0;
}

pub mod radius {
    pub const PANEL: f32 = 10.0;
    pub const PILL: f32 = 15.0;
}

pub mod size {
    pub const CONTROL: f32 = 30.0;
    pub const ICON: f32 = 32.0;
    pub const KNOB_L: f32 = 108.0;
    pub const KNOB_S: f32 = 60.0;
    pub const KNOB_STROKE: f32 = 8.0;
    pub const DIALOG: f32 = 640.0;
    pub const WINDOW: (f32, f32) = (1280.0, 860.0);
}

pub mod text {
    pub const TITLE: f32 = 28.0;
    pub const LABEL: f32 = 11.0;
    pub const VALUE: f32 = 12.0;
    pub const META: f32 = 11.0;
}

#[cfg(test)]
mod tests {
    use super::*;

    fn luminance(c: Rgba) -> f32 {
        let f = |v: u8| {
            let v = v as f32 / 255.0;
            if v <= 0.04045 {
                v / 12.92
            } else {
                ((v + 0.055) / 1.055).powf(2.4)
            }
        };
        0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b)
    }

    fn contrast(a: Rgba, b: Rgba) -> f32 {
        let (a, b) = (luminance(a), luminance(b));
        (a.max(b) + 0.05) / (a.min(b) + 0.05)
    }

    #[test]
    fn readable_text_meets_wcag_aa() {
        for surface in [color::BACKGROUND, color::PANEL_TOP, color::PANEL_BOTTOM] {
            assert!(contrast(color::TEXT, surface) >= 4.5);
            assert!(contrast(color::TEXT_MUTED, surface) >= 4.5);
        }
        for surface in [color::CONTROL, color::CONTROL_ACTIVE] {
            assert!(contrast(color::TEXT, surface) >= 4.5);
        }
    }

    #[test]
    fn sampling_hits_the_stops_and_clamps() {
        let g = &gradient::VALUE;
        assert_eq!(gradient::sample(g, -1.0), g[0]);
        assert_eq!(gradient::sample(g, 0.5), g[1]);
        assert_eq!(gradient::sample(g, 2.0), g[2]);
    }
}
