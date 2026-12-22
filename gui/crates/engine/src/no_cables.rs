//! Stands in for the virtual cables on systems without PulseAudio or PipeWire.

use gui_core::{Cable, CableHost, Cables, Error};

pub struct PulseCables;

pub(crate) fn is_cable(_: &str) -> bool {
    false
}

impl CableHost for PulseCables {
    fn cables(&self) -> Result<Cables, Error> {
        Err(Error::Io("Virtual cables are available on Linux".into()))
    }

    fn switch(&self, _: Cable, _: bool) -> Result<Cables, Error> {
        self.cables()
    }
}
