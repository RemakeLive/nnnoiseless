use crate::lang::tr;
use anyhow::{ensure, Context, Result};
use nnnoiseless::Resampler;
use pipewire as pw;
use pw::spa::{
    param::audio::{AudioFormat, AudioInfoRaw},
    utils::Direction,
};
use std::{
    cell::{Cell, RefCell},
    collections::{BTreeMap, VecDeque},
    rc::{Rc, Weak},
    sync::{
        atomic::{AtomicBool, AtomicU32, Ordering},
        Arc, Mutex,
    },
    time::{Duration, Instant},
};

pub fn trace_enabled() -> bool {
    std::env::var_os("DENOISE_TRAY_TRACE").is_some()
}

pub type Stop = Arc<AtomicBool>;

// The UI consumes level and activity once per polling interval.
#[derive(Default)]
pub struct Feedback {
    pub level: AtomicU32,
    pub activity: [AtomicBool; 6],
    pub error: Mutex<Option<String>>,
}
impl Feedback {
    pub fn take_level(&self) -> f32 {
        f32::from_bits(self.level.swap(0, Ordering::Relaxed))
    }
    pub fn report_error(&self, message: String) {
        if let Ok(mut slot) = self.error.lock() {
            slot.get_or_insert(message);
        }
    }
    pub fn take_error(&self) -> Option<String> {
        self.error.lock().ok()?.take()
    }
}

#[derive(Clone, Debug)]
pub struct Node {
    pub name: String,
    pub label: String,
    pub input: bool,
    pub virtual_node: bool,
}

impl Node {
    fn parse<'a>(get: impl Fn(&str) -> Option<&'a str>) -> Option<Self> {
        let input = match get("media.class")? {
            "Audio/Source" => true,
            "Audio/Sink" => false,
            _ => return None,
        };
        // Registry ids and object serials change when hardware is reconnected.
        let name = get("node.name")?;
        if name.is_empty() || name.starts_with("denoise-tray.") || name.contains(['\n', '\r']) {
            return None;
        }
        let label = ["node.description", "node.nick"]
            .into_iter()
            .filter_map(&get)
            .find(|s| !s.trim().is_empty())
            .unwrap_or(name);
        Some(Self {
            name: name.into(),
            label: label.into(),
            input,
            virtual_node: matches!(get("node.virtual"), Some("true" | "1")),
        })
    }
}

type Nodes = BTreeMap<u32, Rc<Node>>;

// A weak reference expires on global_remove even if the server immediately
// recycles the numeric id or publishes another node with the same name.
fn find_target(nodes: &Nodes, name: &str, input: bool) -> Option<Weak<Node>> {
    nodes
        .values()
        .find(|n| n.name == name && n.input == input)
        .map(Rc::downgrade)
}

#[derive(Default)]
struct Routes {
    // Global port ID -> (node ID, input port)
    ports: BTreeMap<u32, (u32, bool)>,
    // Global link ID -> (output port ID, input port ID)
    links: BTreeMap<u32, (u32, u32)>,
}

impl Routes {
    fn ports_for(&self, stream: u32, target: u32, capture: bool) -> Vec<(u32, u32)> {
        let Some((&local, _)) = self.ports.iter().find(|&(_, &p)| p == (stream, capture)) else {
            return Vec::new();
        };
        self.ports
            .iter()
            .filter(|&(_, &p)| p == (target, !capture))
            .map(|(&remote, _)| {
                if capture {
                    (remote, local)
                } else {
                    (local, remote)
                }
            })
            .filter(|pair| !self.links.values().any(|linked| linked == pair))
            .collect()
    }
}

pub struct Session {
    _listener: pw::registry::Listener,
    _core_listener: pw::core::Listener,
    failure: Rc<RefCell<Option<String>>>,
    routes: Rc<RefCell<Routes>>,
    _registry: pw::registry::RegistryRc,
    nodes: Rc<RefCell<Nodes>>,
    pub core: pw::core::CoreRc,
    main: pw::main_loop::MainLoopRc,
}

impl Session {
    pub fn new() -> Result<Self> {
        if trace_enabled() {
            eprintln!("PipeWire connecting on {:?}", std::thread::current().id());
        }
        pw::init();
        let main = pw::main_loop::MainLoopRc::new(None)?;
        let context = pw::context::ContextRc::new(&main, None)?;
        let core = context.connect_rc(None).context(tr("connect"))?;
        let registry = core.get_registry_rc()?;
        let nodes = Rc::new(RefCell::new(BTreeMap::new()));
        let added = nodes.clone();
        let removed = nodes.clone();
        let routes = Rc::new(RefCell::new(Routes::default()));
        let added_routes = routes.clone();
        let removed_routes = routes.clone();
        let listener = registry
            .add_listener_local()
            .global(move |global| {
                use pw::types::ObjectType;
                let Some(props) = global.props else { return };
                let id = |key| props.get(key)?.parse::<u32>().ok();
                match global.type_ {
                    ObjectType::Node => {
                        if let Some(node) = Node::parse(|k| props.get(k)) {
                            added.borrow_mut().insert(global.id, Rc::new(node));
                        }
                    }
                    ObjectType::Port => {
                        if matches!(props.get("port.control"), Some("true" | "1"))
                            || props
                                .get("format.dsp")
                                .is_some_and(|f| !f.contains("audio"))
                        {
                            return;
                        }
                        if let (Some(node), Some(dir @ ("in" | "out"))) =
                            (id("node.id"), props.get("port.direction"))
                        {
                            added_routes
                                .borrow_mut()
                                .ports
                                .insert(global.id, (node, dir == "in"));
                        }
                    }
                    ObjectType::Link => {
                        if let (Some(from), Some(to)) =
                            (id("link.output.port"), id("link.input.port"))
                        {
                            added_routes
                                .borrow_mut()
                                .links
                                .insert(global.id, (from, to));
                        }
                    }
                    _ => {}
                }
            })
            .global_remove(move |id| {
                removed.borrow_mut().remove(&id);
                let mut routes = removed_routes.borrow_mut();
                routes.ports.remove(&id);
                routes.links.remove(&id);
            })
            .register();
        let done = Rc::new(Cell::new(false));
        let complete = done.clone();
        let pending = core.sync(0)?;
        let failure = Rc::new(RefCell::new(None));
        let failed = failure.clone();
        let core_listener = core
            .add_listener_local()
            .error(move |id, seq, code, message| {
                eprintln!("PipeWire error object={id} seq={seq} code={code}: {message}");
                if id == pw::core::PW_ID_CORE {
                    *failed.borrow_mut() = Some(message.to_owned());
                }
            })
            .done(move |id, seq| {
                if id == pw::core::PW_ID_CORE && seq == pending {
                    complete.set(true);
                }
            })
            .register();
        let session = Self {
            _listener: listener,
            _core_listener: core_listener,
            failure,
            routes,
            _registry: registry,
            nodes,
            core,
            main,
        };
        let start = Instant::now();
        while !done.get() {
            ensure!(
                start.elapsed() < Duration::from_secs(5),
                "{}",
                tr("connect")
            );
            session.iterate(Duration::from_millis(20))?;
        }
        if trace_enabled() {
            eprintln!(
                "PipeWire core sync complete, {} devices",
                session.nodes.borrow().len()
            );
        }
        Ok(session)
    }

    pub fn iterate(&self, timeout: Duration) -> Result<()> {
        let result = self
            .main
            .loop_()
            .iterate(pw::loop_::Timeout::Finite(timeout));
        if result < 0 {
            let error = std::io::Error::from_raw_os_error(-result);
            if error.kind() != std::io::ErrorKind::Interrupted {
                return Err(error).context(tr("connect"));
            }
        }
        if let Some(message) = self.failure.borrow_mut().take() {
            anyhow::bail!("{}: {message}", tr("connect"));
        }
        Ok(())
    }

    pub fn direct_ports(&self, stream: u32, target: &Weak<Node>) -> Vec<(u32, u32)> {
        let nodes = self.nodes.borrow();
        let Some((&id, node)) = nodes.iter().find(|(_, n)| target.ptr_eq(&Rc::downgrade(n))) else {
            return Vec::new();
        };
        self.routes.borrow().ports_for(stream, id, node.input)
    }

    pub fn target(&self, name: &str, input: bool) -> Result<Weak<Node>> {
        find_target(&self.nodes.borrow(), name, input).with_context(|| {
            format!(
                "{}: {name}",
                tr(if input { "no_input" } else { "no_output" })
            )
        })
    }
}

// All callbacks run on the worker's PipeWire loop. The queue holds 48 kHz
// samples for capture and device-rate samples for monitor playback.
#[derive(Default)]
pub struct AudioQueue {
    queue: VecDeque<f32>,
    converter: Option<Resampler>,
    scratch: Vec<f32>,
    primed: bool,
    limit: usize,
}

impl AudioQueue {
    pub fn verification(frames: usize) -> Self {
        Self {
            limit: frames,
            ..Self::default()
        }
    }
    pub fn recorded(&self) -> Vec<f32> {
        self.queue.iter().copied().collect()
    }

    pub fn configure(&mut self, info: &AudioInfoRaw, direction: Direction) -> Result<()> {
        let rate = info.rate();
        ensure!(
            info.format() == AudioFormat::F32LE && info.channels() == 1 && rate > 0,
            "{}",
            tr("format")
        );
        let (from, to) = if direction == Direction::Input {
            (rate, 48000)
        } else {
            (48000, rate)
        };
        *self = Self {
            converter: (from != to).then(|| Resampler::new(from as f64, to as f64, 1)),
            limit: (to as usize / 4).max(4096),
            ..Self::default()
        };
        Ok(())
    }

    pub fn send(&mut self, samples: &[f32]) {
        if let Some(c) = &mut self.converter {
            self.scratch.clear();
            c.process(samples, &mut self.scratch);
            self.queue.extend(&self.scratch);
        } else {
            self.queue.extend(samples);
        }
        self.queue
            .drain(..self.queue.len().saturating_sub(self.limit));
    }

    pub fn drain(&mut self, block: &mut Vec<f32>) {
        block.clear();
        block.extend(self.queue.drain(..));
    }

    pub fn render(&mut self, bytes: &mut [u8]) {
        let frames = bytes.as_chunks_mut::<4>().0;
        if !self.primed && self.queue.len() >= (frames.len() + 512).min(self.limit) {
            self.primed = true;
        }
        for frame in frames {
            let sample = if self.primed {
                self.queue.pop_front()
            } else {
                None
            };
            self.primed = sample.is_some();
            *frame = sample.unwrap_or_default().clamp(-1., 1.).to_le_bytes();
        }
    }
}

pub fn enumerate() -> Result<Vec<Node>> {
    let session = Session::new()?;
    let mut nodes: Vec<_> = session
        .nodes
        .borrow()
        .values()
        .map(|n| (**n).clone())
        .collect();
    nodes.sort_by(|a, b| a.name.cmp(&b.name));
    Ok(nodes)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn capture_waits_for_both_ports_in_either_order() {
        let source = (10, (1, false));
        let stream = (20, (2, true));
        for [first, second] in [[source, stream], [stream, source]] {
            let mut routes = Routes::default();
            routes.ports.insert(first.0, first.1);
            assert!(routes.ports_for(2, 1, true).is_empty());
            routes.ports.insert(second.0, second.1);
            assert_eq!(routes.ports_for(2, 1, true), [(10, 20)]);
            routes.links.insert(30, (10, 20));
            assert!(routes.ports_for(2, 1, true).is_empty());
            routes.links.remove(&30);
            assert_eq!(routes.ports_for(2, 1, true), [(10, 20)]);
        }
    }

    #[test]
    fn monitor_links_late_sink_ports_and_skips_only_exact_pairs() {
        let mut routes = Routes::default();
        routes.ports.extend([
            (10, (1, false)),
            (11, (1, true)),
            (20, (2, true)),
            (21, (2, false)),
            (31, (3, true)),
        ]);
        routes.links.insert(40, (21, 31));
        assert_eq!(routes.ports_for(2, 1, false), [(21, 11)]);
        routes.links.insert(41, (21, 11));
        assert!(routes.ports_for(2, 1, false).is_empty());
        routes.ports.insert(12, (1, true));
        assert_eq!(routes.ports_for(2, 1, false), [(21, 12)]);
        routes.links.remove(&41);
        assert_eq!(routes.ports_for(2, 1, false), [(21, 11), (21, 12)]);
    }

    #[test]
    fn feedback_is_consumed_once() {
        let feedback = Feedback::default();
        feedback.report_error(tr("mic_fallback").into());
        feedback.level.store(0.25f32.to_bits(), Ordering::Relaxed);
        assert_eq!(feedback.take_error().as_deref(), Some(tr("mic_fallback")));
        assert_eq!(feedback.take_error(), None);
        assert_eq!(feedback.take_level(), 0.25);
        assert_eq!(feedback.take_level(), 0.);
    }

    #[test]
    fn target_checks_direction_and_expires_on_id_reuse() {
        let add = || {
            Rc::new(Node {
                name: "source".into(),
                label: "Mic".into(),
                input: true,
                virtual_node: false,
            })
        };
        let mut nodes = Nodes::from([(42, add())]);
        assert!(find_target(&nodes, "Mic", true).is_none());
        assert!(find_target(&nodes, "source", false).is_none());
        let original = find_target(&nodes, "source", true).unwrap();
        assert!(original.upgrade().is_some());
        nodes.remove(&42);
        nodes.insert(42, add());
        assert!(original.upgrade().is_none());
        assert!(find_target(&nodes, "source", true).is_some());
    }

    #[test]
    fn registry_filters_and_label_priority() {
        let parse = |class: &str, name: &str, description: &str, nick: &str| {
            Node::parse(|key| match key {
                "media.class" => Some(class),
                "node.name" => Some(name),
                "node.description" => Some(description),
                "node.nick" => Some(nick),
                _ => None,
            })
        };
        let source = parse("Audio/Source", "in", "Microphone", "Mic").unwrap();
        assert!(source.input);
        assert_eq!(source.label, "Microphone");
        let sink = parse("Audio/Sink", "out", " ", "Speakers").unwrap();
        assert!(!sink.input);
        assert_eq!(sink.label, "Speakers");
        assert_eq!(parse("Audio/Sink", "out", "", "").unwrap().label, "out");
        assert!(parse("Stream/Output/Audio", "player", "", "").is_none());
        assert!(parse("Audio/Source", "denoise-tray.mic1", "", "").is_none());
        assert!(parse("Audio/Source", "", "", "").is_none());
    }

    fn format(rate: u32) -> AudioInfoRaw {
        let mut info = AudioInfoRaw::new();
        info.set_format(AudioFormat::F32LE);
        info.set_channels(1);
        info.set_rate(rate);
        info
    }

    #[test]
    fn queues_convert_in_opposite_directions_and_reset_on_format_change() {
        for (direction, from, to) in [
            (Direction::Input, 4410, 4800),
            (Direction::Output, 4800, 4410),
        ] {
            let mut q = AudioQueue::default();
            q.configure(&format(44100), direction).unwrap();
            for chunk in vec![0.25; from].chunks(137) {
                q.send(chunk);
            }
            let mut tail = Vec::new();
            q.converter.as_mut().unwrap().flush(&mut tail);
            assert!((q.queue.len() + tail.len()).abs_diff(to) <= 1);
            assert!((q.queue[256] - 0.25).abs() < 0.001);
            q.configure(&format(48000), direction).unwrap();
            assert!(q.converter.is_none());
            assert!(q.queue.is_empty());
            q.send(&[0.5, -0.25]);
            assert_eq!(q.recorded(), [0.5, -0.25]);
        }
    }

    #[test]
    fn invalid_format_is_rejected() {
        let mut q = AudioQueue::default();
        let mut info = format(0);
        assert!(q.configure(&info, Direction::Input).is_err());
        info.set_rate(48000);
        info.set_channels(2);
        assert!(q.configure(&info, Direction::Input).is_err());
        info.set_channels(1);
        info.set_format(AudioFormat::S16LE);
        assert!(q.configure(&info, Direction::Output).is_err());
    }

    #[test]
    fn monitor_primes_and_clips_only_at_playback() {
        let mut q = AudioQueue::default();
        q.configure(&format(48000), Direction::Output).unwrap();
        q.send(&[1.5, -1.5]);
        let mut buf = [1; 8];
        q.render(&mut buf);
        assert_eq!(buf, [0; 8]);
        assert_eq!(q.recorded(), [1.5, -1.5]);
        q.send(&[0.; 512]);
        q.render(&mut buf);
        assert_eq!(
            buf,
            [1f32.to_le_bytes(), (-1f32).to_le_bytes()]
                .concat()
                .as_slice()
        );
    }
}
