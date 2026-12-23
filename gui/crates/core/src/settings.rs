use crate::{EqSettings, ModelId};

/// How the gains of several channels are combined.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub enum ChannelLink {
    Independent,
    #[default]
    Max,
    Mean,
}

impl ChannelLink {
    pub const ALL: [Self; 3] = [Self::Max, Self::Mean, Self::Independent];
}

impl std::fmt::Display for ChannelLink {
    fn fmt(&self, f: &mut std::fmt::Formatter<'_>) -> std::fmt::Result {
        f.write_str(match self {
            Self::Independent => "Independent",
            Self::Max => "Linked max",
            Self::Mean => "Linked mean",
        })
    }
}

/// Every continuous or stepped parameter.
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Param {
    MaxAttenuation,
    VadThreshold,
    Lookahead,
    GainDecay,
    GainRise,
    SilenceDecay,
    PitchInterval,
    InputGain,
    OutputGain,
}

/// Range, resolution and starting point of a [`Param`].
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Spec {
    pub min: f32,
    pub max: f32,
    pub step: f32,
    pub default: f32,
}

impl Param {
    pub const ALL: [Self; 9] = [
        Self::MaxAttenuation,
        Self::VadThreshold,
        Self::Lookahead,
        Self::GainDecay,
        Self::GainRise,
        Self::SilenceDecay,
        Self::PitchInterval,
        Self::InputGain,
        Self::OutputGain,
    ];

    pub const fn spec(self) -> Spec {
        let (min, max, step, default) = match self {
            // The top of the range means "no limit".
            Self::MaxAttenuation => (0.0, 60.0, 1.0, 60.0),
            Self::VadThreshold => (0.0, 1.0, 0.01, 0.0),
            Self::Lookahead => (0.0, 10.0, 1.0, 0.0),
            Self::GainDecay => (0.0, 1.0, 0.01, 0.6),
            Self::GainRise => (0.0, 1.0, 0.01, 1.0),
            Self::SilenceDecay => (0.0, 1.0, 0.01, 1.0),
            Self::PitchInterval => (1.0, 6.0, 1.0, 1.0),
            Self::InputGain | Self::OutputGain => (-24.0, 24.0, 0.5, 0.0),
        };
        Spec {
            min,
            max,
            step,
            default,
        }
    }

    pub fn default_fraction(self) -> f32 {
        self.to_fraction(self.spec().default)
    }

    /// One step as a fraction of the range.
    pub fn step_fraction(self) -> f32 {
        let s = self.spec();
        s.step / (s.max - s.min)
    }

    fn to_fraction(self, value: f32) -> f32 {
        let s = self.spec();
        (value - s.min) / (s.max - s.min)
    }
}

/// User-adjustable processing settings. The defaults match the original RNNoise path.
#[derive(Clone, Debug, PartialEq)]
pub struct Settings {
    values: [f32; Param::ALL.len()],
    pub pitch_filter: bool,
    pub phase_compensation: bool,
    pub link: ChannelLink,
    pub eq: EqSettings,
    pub model: ModelId,
}

impl Settings {
    pub fn new(model: ModelId) -> Self {
        Self {
            model,
            eq: EqSettings::default(),
            values: Param::ALL.map(|p| p.spec().default),
            pitch_filter: true,
            phase_compensation: false,
            link: ChannelLink::default(),
        }
    }

    pub fn get(&self, param: Param) -> f32 {
        self.values[param as usize]
    }

    /// Clamps to the range and rounds to the nearest step. Ignores NaN.
    pub fn set(&mut self, param: Param, value: f32) {
        if value.is_nan() {
            return;
        }
        let s = param.spec();
        let steps = ((value.clamp(s.min, s.max) - s.min) / s.step).round();
        let value = (s.min + steps * s.step).min(s.max);
        // Use the exact stored default for its grid position.
        let default_step = ((s.default - s.min) / s.step).round();
        self.values[param as usize] = if steps == default_step {
            s.default
        } else {
            value
        };
    }

    pub fn fraction(&self, param: Param) -> f32 {
        param.to_fraction(self.get(param))
    }

    pub fn set_fraction(&mut self, param: Param, fraction: f32) {
        let s = param.spec();
        self.set(param, s.min + fraction * (s.max - s.min));
    }

    /// The attenuation limit in dB, or `None` when unlimited.
    pub fn max_attenuation_db(&self) -> Option<f32> {
        let db = self.get(Param::MaxAttenuation);
        (db < Param::MaxAttenuation.spec().max).then_some(db)
    }

    /// The value formatted for display.
    pub fn display(&self, param: Param) -> String {
        let v = self.get(param);
        match param {
            Param::MaxAttenuation => self
                .max_attenuation_db()
                .map_or("NO LIMIT".into(), |db| format!("{db:.0} dB")),
            Param::Lookahead => format!("{:.0} ms", v * 10.0),
            Param::PitchInterval => format!("{v:.0}x"),
            Param::InputGain | Param::OutputGain => format!("{v:+.1} dB"),
            _ => format!("{:.0} %", v * 100.0),
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn settings() -> Settings {
        Settings::new(ModelId::BuiltIn("test"))
    }

    #[test]
    fn params_index_their_own_slot_and_defaults_round_trip() {
        for (i, p) in Param::ALL.into_iter().enumerate() {
            assert_eq!(p as usize, i);
            let mut s = settings();
            s.set_fraction(p, p.default_fraction());
            assert_eq!(s.get(p), p.spec().default, "{p:?}");
        }
    }

    #[test]
    fn values_are_clamped_and_quantized() {
        let mut s = settings();
        s.set(Param::Lookahead, 2.4);
        assert_eq!(s.get(Param::Lookahead), 2.0);
        s.set(Param::Lookahead, 99.0);
        assert_eq!(s.get(Param::Lookahead), 10.0);
        s.set(Param::Lookahead, f32::NAN);
        assert_eq!(s.get(Param::Lookahead), 10.0);
    }

    #[test]
    fn top_of_the_attenuation_range_means_unlimited() {
        let mut s = settings();
        assert_eq!(s.max_attenuation_db(), None);
        s.set(Param::MaxAttenuation, 12.0);
        assert_eq!(s.max_attenuation_db(), Some(12.0));
    }
}
