use crate::{
    devices::{trace_enabled, AudioQueue, Feedback, Node, QueueStats, Session, Stop},
    dsp::Pipeline,
    lang::tr,
    Audio,
};
use anyhow::{bail, ensure, Context, Result};
use pipewire as pw;
use pw::{
    properties::properties,
    proxy::ProxyT,
    spa,
    stream::{Stream, StreamBox, StreamFlags, StreamListener, StreamState},
};
use spa::{
    pod::{serialize::PodSerializer, Object, Pod, Value},
    utils::Direction,
};
use std::{
    cell::{Cell, RefCell},
    collections::{BTreeMap, VecDeque},
    rc::{Rc, Weak},
    sync::{atomic::Ordering, Arc},
    time::{Duration, Instant},
};

const NAME: &str = "denoise-tray.source";
const SINK: &str = "denoise-tray.sink";
const PORTS: &str = "{ mode = dsp monitor = false position = preserve }";
const LIVE_LATENCY: &str = "480/48000";
// Leave time for both denoisers on the main loop during verification.
const TEST_LATENCY: &str = "2048/48000";
const PERIOD: Duration = Duration::from_millis(2);
// Test only. Identify the first payload sample even if the recorder got
// multiple quanta of silence during graph negotiation.
const SYNC: [f32; 12] = [
    0.04, -0.04, -0.04, 0.04, -0.04, 0.04, 0.04, 0.04, -0.04, -0.04, -0.04, 0.04,
];

fn connect(stream: &Stream, direction: Direction, flags: StreamFlags) -> Result<()> {
    let mut info = spa::param::audio::AudioInfoRaw::new();
    info.set_format(spa::param::audio::AudioFormat::F32LE);
    info.set_rate(48000);
    info.set_channels(1);
    let mut positions = [0; spa::param::audio::MAX_CHANNELS];
    positions[0] = spa::sys::SPA_AUDIO_CHANNEL_MONO;
    info.set_position(positions);
    let bytes = PodSerializer::serialize(
        std::io::Cursor::new(Vec::new()),
        &Value::Object(Object {
            type_: spa::sys::SPA_TYPE_OBJECT_Format,
            id: spa::sys::SPA_PARAM_EnumFormat,
            properties: info.into(),
        }),
    )
    .map_err(|_| anyhow::anyhow!(tr("serialize")))?
    .0
    .into_inner();

    stream.connect(
        direction,
        None,
        flags | StreamFlags::MAP_BUFFERS,
        &mut [Pod::from_bytes(&bytes).context(tr("invalid"))?],
    )?;
    Ok(())
}
fn trace_state<T>(s: &Stream, _: &mut T, old: StreamState, new: StreamState) {
    if trace_enabled() {
        eprintln!(
            "PipeWire {} node={} {old:?} -> {new:?}",
            s.name(),
            s.node_id()
        );
    }
}

fn check(s: &Stream) -> Result<()> {
    match s.state() {
        StreamState::Error(e) => bail!("{}: {e}", tr("stream")),
        StreamState::Unconnected => bail!(tr("disconnected")),
        _ => Ok(()),
    }
}

#[derive(Default)]
struct Playback {
    queue: VecDeque<f32>,
    clock: usize,
    quantum: usize,
    started: bool,
    drained: bool,
    gaps: usize,
}
impl Playback {
    fn render(&mut self, bytes: &mut [u8]) {
        self.quantum = bytes.len() / 4;
        self.clock += self.quantum;
        // Prime on two quanta plus margin so a slow scheduling period right
        // after start does not immediately re-underrun the stream.
        if !self.started && (self.queue.len() >= self.quantum * 2 + 512 || self.drained) {
            self.started = true;
        }
        if self.started && self.queue.len() < self.quantum && !self.drained {
            self.gaps += 1;
            self.started = false;
        }
        for frame in bytes.as_chunks_mut::<4>().0 {
            let x = if self.started {
                self.queue.pop_front().unwrap_or_default()
            } else {
                0.
            };
            frame.copy_from_slice(&x.to_le_bytes());
        }
    }
}

#[derive(Default)]
struct Recording {
    data: Vec<f32>,
    offset: Option<usize>,
    received: Option<Instant>,
}
impl Recording {
    fn append(&mut self, bytes: &[u8]) {
        self.append_samples(
            bytes
                .as_chunks::<4>()
                .0
                .iter()
                .map(|b| f32::from_le_bytes(*b)),
        );
    }
    fn append_samples(&mut self, samples: impl Iterator<Item = f32>) {
        let from = self.data.len().saturating_sub(SYNC.len());
        self.data.extend(samples);
        if self.offset.is_none() {
            if let Some(i) = self.data[from..]
                .windows(SYNC.len())
                .position(|s| s.iter().zip(SYNC).all(|(a, b)| a * b > 0.000001))
            {
                self.offset = Some(from + i + SYNC.len());
                self.received = Some(Instant::now());
            }
        }
    }
}

// Listeners run on the main loop. Drop the listener before its stream.
struct Endpoint<'a, T> {
    _listener: StreamListener<Rc<RefCell<T>>>,
    stream: StreamBox<'a>,
    data: Rc<RefCell<T>>,
}

fn write_audio(s: &Stream, render: impl FnOnce(&mut [u8])) {
    let Some(mut buf) = s.dequeue_buffer() else {
        return;
    };
    let requested = buf.requested() as usize;
    let Some(data) = buf.datas_mut().first_mut() else {
        return;
    };
    let Some(bytes) = data.data() else { return };
    let n = (if requested == 0 { 480 } else { requested }).min(bytes.len() / 4);
    render(&mut bytes[..4 * n]);
    let chunk = data.chunk_mut();
    *chunk.offset_mut() = 0;
    *chunk.stride_mut() = 4;
    *chunk.size_mut() = (4 * n) as u32;
}
fn read_audio(s: &Stream, append: impl FnOnce(&[u8])) {
    let Some(mut buf) = s.dequeue_buffer() else {
        return;
    };
    let Some(d) = buf.datas_mut().first_mut() else {
        return;
    };
    let start = d.chunk().offset() as usize;
    let end = start.saturating_add(d.chunk().size() as usize);
    if let Some(bytes) = d.data().and_then(|b| b.get(start..end)) {
        append(bytes);
    }
}
fn playback(stream: StreamBox<'_>) -> Result<Endpoint<'_, Playback>> {
    let play = Rc::new(RefCell::new(Playback::default()));
    let listener = stream
        .add_local_listener_with_user_data(play.clone())
        .state_changed(trace_state)
        .process(|s, state| {
            write_audio(s, |bytes| state.borrow_mut().render(bytes));
        })
        .register()?;
    connect(&stream, Direction::Output, StreamFlags::empty())?;
    Ok(Endpoint {
        _listener: listener,
        stream,
        data: play,
    })
}

fn capture<'a, T: Default + 'static>(
    stream: StreamBox<'a>,
    append: fn(&mut T, &[u8]),
) -> Result<Endpoint<'a, T>> {
    let data = Rc::new(RefCell::new(T::default()));
    let listener = stream
        .add_local_listener_with_user_data(data.clone())
        .state_changed(trace_state)
        .process(move |s, r| {
            read_audio(s, |bytes| append(&mut r.borrow_mut(), bytes));
        })
        .register()?;
    connect(&stream, Direction::Input, StreamFlags::empty())?;
    Ok(Endpoint {
        _listener: listener,
        stream,
        data,
    })
}

fn microphone<'a>(core: &'a pw::core::Core, latency: &str) -> Result<Endpoint<'a, Playback>> {
    named_microphone(core, latency, NAME, "Denoised Microphone")
}

fn named_microphone<'a>(
    core: &'a pw::core::Core,
    latency: &str,
    name: &str,
    description: &str,
) -> Result<Endpoint<'a, Playback>> {
    let source = StreamBox::new(
        core,
        description,
        properties! {
            "media.type"=>"Audio","media.category"=>"Capture","media.role"=>"Communication",
            "media.class"=>"Audio/Source","node.name"=>name,"node.description"=>description,
            "node.virtual"=>"true","node.latency"=>latency,"node.link-group"=>"denoise-tray-in","audio.channels"=>"1","audio.position"=>"[ MONO ]",
            "priority.session"=>"1","adapter.auto-port-config"=>PORTS
        },
    )?;
    playback(source)
}

fn sink<'a>(core: &'a pw::core::Core, latency: &str) -> Result<Endpoint<'a, Vec<f32>>> {
    named_sink(core, latency, SINK, "Denoised Output")
}

fn named_sink<'a>(
    core: &'a pw::core::Core,
    latency: &str,
    name: &str,
    description: &str,
) -> Result<Endpoint<'a, Vec<f32>>> {
    let stream = StreamBox::new(
        core,
        description,
        properties! {
            "media.type"=>"Audio","media.category"=>"Playback","media.class"=>"Audio/Sink",
            "node.name"=>name,"node.description"=>description,"node.virtual"=>"true",
            "node.latency"=>latency,"node.link-group"=>"denoise-tray-out","audio.channels"=>"1","audio.position"=>"[ MONO ]",
            "priority.session"=>"1","adapter.auto-port-config"=>PORTS
        },
    )?;
    capture(stream, decode)
}

fn decode(samples: &mut Vec<f32>, bytes: &[u8]) {
    samples.extend(
        bytes
            .as_chunks::<4>()
            .0
            .iter()
            .map(|b| f32::from_le_bytes(*b)),
    )
}

struct Output {
    pipeline: Pipeline,
    monitor: AudioQueue,
    clean: Vec<f32>,
}
impl Output {
    fn new(model: &str, monitor: AudioQueue) -> Result<Self> {
        Ok(Self {
            pipeline: Pipeline::new(model, 48000)?,
            monitor,
            clean: Vec::new(),
        })
    }
    fn push(&mut self, samples: &[f32], last: bool) -> Result<()> {
        self.clean.clear();
        self.pipeline.push(samples, last, &mut self.clean)?;
        self.monitor.send(&self.clean);
        Ok(())
    }
}

#[derive(Default)]
struct HardwareData {
    audio: AudioQueue,
    decoded: Vec<f32>,
    configured: bool,
    invalid: bool,
}

// Keep the proxy alive from the create request through server removal.
// The registry may take several loop iterations to announce a new link.
struct DirectLink {
    _listener: pw::proxy::ProxyListener,
    _link: pw::link::Link,
    removed: Rc<Cell<bool>>,
    error: Rc<RefCell<Option<String>>>,
}

impl DirectLink {
    fn new(core: &pw::core::Core, from: u32, to: u32) -> Result<Self> {
        if trace_enabled() {
            eprintln!("PipeWire direct link {from} -> {to}");
        }
        let link = link(core, from, to)?;
        let removed = Rc::new(Cell::new(false));
        let flag = removed.clone();
        let error = Rc::new(RefCell::new(None));
        let failure = error.clone();
        let listener = link
            .upcast_ref()
            .add_listener_local()
            .removed(move || flag.set(true))
            .error(move |_, _, message| *failure.borrow_mut() = Some(message.to_owned()))
            .register();
        Ok(Self {
            _listener: listener,
            _link: link,
            removed,
            error,
        })
    }
}

struct Hardware<'a> {
    links: BTreeMap<(u32, u32), DirectLink>,
    endpoint: Endpoint<'a, HardwareData>,
    target: Option<Weak<Node>>,
    waiting: Option<Instant>,
    retry_after: Option<Instant>,
    started: bool,
}

impl<'a> Hardware<'a> {
    fn open(session: &'a Session, direction: Direction, name: Option<&str>) -> Result<Self> {
        let input = direction == Direction::Input;
        let mut props = properties! {
            "media.type"=>"Audio",
            "media.category"=>if input {"Capture"} else {"Playback"},
            "media.role"=>"Communication",
            "node.latency"=>LIVE_LATENCY
        };
        props.insert(
            "node.link-group",
            if input {
                "denoise-tray-in"
            } else {
                "denoise-tray-out"
            },
        );
        let (target, flags) = if let Some(name) = name {
            props.insert("adapter.auto-port-config", PORTS);
            props.insert("node.autoconnect", "false");
            (
                Some(session.target(name, input)?),
                StreamFlags::DONT_RECONNECT,
            )
        } else {
            (None, StreamFlags::AUTOCONNECT)
        };
        let stream = StreamBox::new(
            &session.core,
            if input {
                "denoise-tray capture"
            } else {
                "denoise-tray monitor"
            },
            props,
        )?;
        let data = Rc::new(RefCell::new(HardwareData::default()));
        let listener = stream
            .add_local_listener_with_user_data(data.clone())
            .state_changed(trace_state)
            .param_changed(move |_, data, id, param| {
                if id != spa::param::ParamType::Format.as_raw() {
                    return;
                }
                let mut state = data.borrow_mut();
                state.configured = false;
                if let Some(param) = param {
                    let mut info = spa::param::audio::AudioInfoRaw::new();
                    if info.parse(param).is_err()
                        || state.audio.configure(&info, direction).is_err()
                    {
                        state.invalid = true;
                    } else {
                        state.configured = true;
                    }
                }
            })
            .process(move |s, data| {
                let mut state = data.borrow_mut();
                if !state.configured {
                    return;
                }
                if input {
                    read_audio(s, |bytes| {
                        let HardwareData { decoded, audio, .. } = &mut *state;
                        decoded.clear();
                        decode(decoded, bytes);
                        audio.send(decoded);
                    });
                } else {
                    write_audio(s, |bytes| state.audio.render(bytes));
                }
            })
            .register()?;
        connect(&stream, direction, flags)?;
        Ok(Self {
            endpoint: Endpoint {
                _listener: listener,
                stream,
                data,
            },
            target,
            links: BTreeMap::new(),
            waiting: None,
            retry_after: None,
            started: false,
        })
    }

    fn check(&mut self, session: &Session) -> Result<()> {
        check(&self.endpoint.stream)?;
        let stream = &self.endpoint.stream;
        if let Some(target) = &self.target {
            ensure!(target.upgrade().is_some(), "{}", tr("disconnect"));
            for link in self.links.values() {
                if let Some(message) = link.error.borrow_mut().take() {
                    bail!("{}: {message}", tr("stream"));
                }
            }
            // A rejected link may be removed before the registry announces it.
            // Bound retries while the normal route timeout is running.
            let count = self.links.len();
            self.links.retain(|_, link| !link.removed.get());
            if count != self.links.len() {
                self.retry_after = Some(Instant::now() + Duration::from_millis(250));
            }
            if self.retry_after.is_none_or(|t| Instant::now() >= t) {
                for pair @ (from, to) in session.direct_ports(stream.node_id(), target) {
                    if let std::collections::btree_map::Entry::Vacant(entry) =
                        self.links.entry(pair)
                    {
                        entry.insert(DirectLink::new(&session.core, from, to)?);
                    }
                }
            }
        }
        let state = self.endpoint.data.borrow();
        ensure!(!state.invalid, "{}", tr("format"));
        // A session manager can leave a stream paused without a link or error.
        if stream.state() == StreamState::Streaming && state.configured {
            self.started = true;
            self.waiting = None;
        } else {
            let elapsed = self.waiting.get_or_insert_with(Instant::now).elapsed();
            ensure!(
                elapsed < Duration::from_secs(5),
                "{}: {} node={} {:?} configured={}",
                tr("route_timeout"),
                stream.name(),
                stream.node_id(),
                stream.state(),
                state.configured
            );
        }
        Ok(())
    }
}

// Observe the callback on the same PipeWire loop. Keep logging and UI
// updates outside process(), and never count padding as playback.
struct Monitor<'a> {
    output: Hardware<'a>,
    previous: QueueStats,
    trace: Option<Instant>,
}

impl<'a> Monitor<'a> {
    fn new(output: Hardware<'a>) -> Self {
        Self {
            output,
            previous: QueueStats::default(),
            trace: trace_enabled().then(Instant::now),
        }
    }

    fn check(&mut self, session: &Session, feedback: &Feedback, index: usize) -> Result<()> {
        self.output.check(session)?;
        let stats = self.output.endpoint.data.borrow().audio.stats;
        if stats.rendered > self.previous.rendered {
            feedback.mark_active(index);
        }
        if let Some(last) = &mut self.trace {
            if last.elapsed() >= Duration::from_secs(1)
                || stats.transitions != self.previous.transitions
            {
                eprintln!(
                    "PipeWire monitor slot={} sent={} rendered={} drops={} dropped_frames={} primed={} transitions={}",
                    index + 1, stats.sent, stats.rendered, stats.drops, stats.dropped, stats.primed, stats.transitions
                );
                *last = Instant::now();
            }
        }
        self.previous = stats;
        Ok(())
    }
}

pub enum MonitorTarget {
    Off,
    SystemDefault,
    Device(String),
}

pub enum Kind {
    Mic,
    Sink(MonitorTarget),
}

pub struct VirtualDevice {
    pub slot: usize,
    pub name: String,
    pub kind: Kind,
}

fn rms(samples: &[f32]) -> f32 {
    (samples.iter().map(|x| x * x).sum::<f32>() / samples.len() as f32)
        .sqrt()
        .min(1.)
}

fn check_registration(stream: &Stream, start: Instant) -> Result<()> {
    check(stream)?;
    ensure!(
        stream.state() != StreamState::Connecting || start.elapsed() < Duration::from_secs(5),
        "{}: {}",
        tr("registration_timeout"),
        stream.name()
    );
    Ok(())
}

pub fn live(
    input: Option<String>,
    devices: Vec<VirtualDevice>,
    model: &str,
    stop: Stop,
    feedback: Arc<Feedback>,
) -> Result<()> {
    ensure!(!devices.is_empty(), tr("empty"));
    let session = Session::new()?;
    let core = &session.core;
    let mut capture = if devices.iter().any(|d| matches!(d.kind, Kind::Mic)) {
        match Hardware::open(&session, Direction::Input, input.as_deref()) {
            Ok(stream) => Some((stream, Pipeline::new(model, 48000)?)),
            Err(e) if devices.iter().any(|d| matches!(d.kind, Kind::Sink(_))) => {
                let message = format!("{}\n{e:#}", tr("mic_fallback"));
                eprintln!("{message}");
                feedback.report_error(message);
                None
            }
            Err(e) => return Err(e),
        }
    } else {
        None
    };
    let mut sources = Vec::new();
    let mut sinks = Vec::new();
    for VirtualDevice { slot, name, kind } in devices {
        match kind {
            Kind::Mic if capture.is_none() => continue,
            Kind::Mic => {
                let id = format!("denoise-tray.mic{slot}");
                sources.push((slot - 1, named_microphone(core, LIVE_LATENCY, &id, &name)?));
            }
            Kind::Sink(target) => {
                let id = format!("denoise-tray.sink{slot}");
                let sink = named_sink(core, LIVE_LATENCY, &id, &name)?;
                let monitor = match target {
                    MonitorTarget::Off => Ok(None),
                    MonitorTarget::SystemDefault => {
                        Hardware::open(&session, Direction::Output, None).map(Some)
                    }
                    MonitorTarget::Device(name) => {
                        Hardware::open(&session, Direction::Output, Some(&name)).map(Some)
                    }
                }
                .unwrap_or_else(|e| {
                    feedback.report_error(format!("{} {slot}: {e:#}", tr("monitor")));
                    None
                });
                sinks.push((
                    slot - 1,
                    sink,
                    Pipeline::new(model, 48000)?,
                    monitor.map(Monitor::new),
                ));
            }
        }
    }
    let mut block = Vec::new();
    let mut clean = Vec::new();
    let registration = Instant::now();
    if trace_enabled() {
        eprintln!(
            "PipeWire live loop starting, {} sources, {} sinks",
            sources.len(),
            sinks.len()
        );
    }
    while !stop.load(Ordering::Acquire) {
        session.iterate(PERIOD)?;
        if let Some((stream, _)) = &mut capture {
            if let Err(e) = stream.check(&session) {
                if stream.started || sinks.is_empty() {
                    return Err(e.context(tr("mic")));
                }
                feedback.report_error(format!("{}\n{e:#}", tr("mic_fallback")));
                capture = None;
                sources.clear();
            }
        }
        let mut level = None;
        for (_, source) in &sources {
            check_registration(&source.stream, registration)?;
        }
        // The sink runs even when no microphone samples are available.
        for (index, sink, pipeline, monitor) in &mut sinks {
            check_registration(&sink.stream, registration)?;
            if let Some(output) = monitor {
                if let Err(e) = output.check(&session, &feedback, *index) {
                    feedback.clear_activity(*index);
                    feedback.report_error(format!("{} {}: {e:#}", tr("monitor"), *index + 1));
                    *monitor = None;
                }
            }
            let mut samples = sink.data.borrow_mut();
            if !samples.is_empty() {
                clean.clear();
                pipeline.push(&samples, false, &mut clean)?;
                feedback.apply_gain(&mut clean);
                if !clean.is_empty() {
                    level = Some(rms(&clean).max(level.unwrap_or(0.)));
                }
                if let Some(monitor) = monitor {
                    let mut state = monitor.output.endpoint.data.borrow_mut();
                    if state.configured {
                        state.audio.send(&clean);
                    }
                }
                samples.clear();
            }
        }
        if let Some((stream, pipeline)) = &mut capture {
            stream.endpoint.data.borrow_mut().audio.drain(&mut block);
            if !block.is_empty() {
                clean.clear();
                pipeline.push(&block, false, &mut clean)?;
                feedback.apply_gain(&mut clean);
                if !clean.is_empty() {
                    level = Some(rms(&clean));
                    for (index, source) in &sources {
                        let mut p = source.data.borrow_mut();
                        p.queue.extend(&clean);
                        let excess = p
                            .queue
                            .len()
                            .saturating_sub((p.quantum * 2 + 512).max(1440));
                        p.queue.drain(..excess);
                        feedback.mark_active(*index);
                    }
                }
            }
        }
        if let Some(level) = level {
            feedback.level.store(level.to_bits(), Ordering::Relaxed);
        }
    }
    if trace_enabled() {
        eprintln!(
            "PipeWire live loop stopped by UI after {:?}",
            registration.elapsed()
        );
    }
    Ok(())
}

// The caller owns the link proxy for as long as audio should flow.
fn link(core: &pw::core::Core, from: u32, to: u32) -> Result<pw::link::Link> {
    Ok(core.create_object(
        "link-factory",
        &properties! {
            "link.output.port"=>from.to_string(),
            "link.input.port"=>to.to_string()
        },
    )?)
}

// Streaming can precede delivery of the first usable buffer. Repeat a
// positive sample (which cannot match SYNC) until it crosses each link.
const PILOT: f32 = 1. / 64.;

fn prime(player: &mut Playback) {
    player.drained = true;
    player.queue.resize(player.quantum.max(1), PILOT);
}

struct Probe {
    audio: Vec<f32>,
    recording: Recording,
    output: Output,
    processed: usize,
}
impl Probe {
    fn new(input: &Audio, model: &str) -> Result<Self> {
        let mut audio = Vec::with_capacity(input.length());
        if input.rate == 48000 {
            audio.extend_from_slice(&input.samples);
        } else {
            let mut converter = nnnoiseless::Resampler::new(input.rate as f64, 48000., 1);
            converter.process(&input.samples, &mut audio);
            converter.flush(&mut audio);
        }
        audio.resize(input.length(), 0.);
        // Distinguish the call from the simultaneous microphone signal.
        audio.reverse();
        Ok(Self {
            output: Output::new(model, AudioQueue::verification(audio.len() + 1))?,
            audio,
            recording: Recording::default(),
            processed: 0,
        })
    }
    fn start(&self, player: &mut Playback) {
        player.queue.extend(SYNC);
        player.queue.extend(&self.audio);
        player.drained = true;
    }
    fn receive(&mut self, samples: &[f32]) -> Result<()> {
        if self.processed == self.audio.len() {
            return Ok(());
        }
        self.recording.append_samples(samples.iter().copied());
        let Some(offset) = self.recording.offset else {
            return Ok(());
        };
        let end = (self.recording.data.len() - offset).min(self.audio.len());
        let payload = &self.recording.data[offset + self.processed..offset + end];
        ensure!(
            payload == &self.audio[self.processed..end],
            "virtual sink playback mismatch at block starting {}",
            self.processed
        );
        self.output.push(payload, end == self.audio.len())?;
        self.processed = end;
        Ok(())
    }
    fn verify(self, model: &str) -> Result<()> {
        let actual = self.output.monitor.recorded();
        let mut expected = Vec::new();
        Pipeline::new(model, 48000)?.push(&self.audio, true, &mut expected)?;
        ensure!(
            actual == expected,
            "denoised monitor mismatch ({} of {} samples received)",
            actual.len(),
            expected.len()
        );
        eprintln!(
            "virtual sink to monitor: {} frames match offline denoising",
            actual.len()
        );
        Ok(())
    }
}

pub fn test(input: Audio, mut pipeline: Pipeline, model: &str) -> Result<Vec<f32>> {
    let mut probe = Probe::new(&input, model)?;
    pw::init();
    let main = pw::main_loop::MainLoopRc::new(None)?;
    let context = pw::context::ContextRc::new(&main, None)?;
    let core = context.connect_rc(None).context("connect to PipeWire")?;
    let source = microphone(&core, TEST_LATENCY)?;
    let sink = sink(&core, TEST_LATENCY)?;
    // A second native client plays the call and records the microphone.
    let client = context.connect_rc(None)?;
    let recorder = capture(
        StreamBox::new(
            &client,
            "denoise-tray recorder",
            properties! {
                "media.type"=>"Audio","media.category"=>"Capture","target.object"=>NAME,
                "node.autoconnect"=>"false","node.dont-fallback"=>"true","node.latency"=>TEST_LATENCY
            },
        )?,
        Recording::append,
    )?;
    let player = playback(StreamBox::new(
        &client,
        "denoise-tray caller",
        properties! {
            "media.type"=>"Audio","media.category"=>"Playback","target.object"=>SINK,
            "node.autoconnect"=>"false","node.dont-fallback"=>"true","node.latency"=>TEST_LATENCY
        },
    )?)?;
    let streams = [
        &source.stream,
        &sink.stream,
        &recorder.stream,
        &player.stream,
    ];
    let begin = Instant::now();
    let wait = || -> Result<()> {
        main.loop_().iterate(pw::loop_::Timeout::Finite(PERIOD));
        for s in streams {
            check(s)?;
        }
        Ok(())
    };
    while streams.iter().any(|s| s.state() == StreamState::Connecting) {
        wait()?;
        ensure!(
            begin.elapsed() < Duration::from_secs(5),
            "PipeWire registration timed out"
        );
    }
    eprintln!(
        "Denoised Microphone node={} Denoised Output node={}",
        source.stream.node_id(),
        sink.stream.node_id()
    );
    // A stream can be Paused before the daemon publishes its DSP port.
    // Watch on the same connection that will request both links.
    let nodes = streams.map(|s| s.node_id());
    let ports = Rc::new(RefCell::new([None; 4]));
    let found = ports.clone();
    let registry = core.get_registry()?;
    let _listener = registry
        .add_listener_local()
        .global(move |global| {
            if global.type_ != pw::types::ObjectType::Port {
                return;
            }
            let Some(node) = global
                .props
                .and_then(|p| p.get("node.id")?.parse::<u32>().ok())
            else {
                return;
            };
            if let Some(i) = nodes.iter().position(|&id| id == node) {
                // DSP-mode nodes expose both directions: the mic/caller send
                // from their output port, the sink/recorder read on input.
                let want = ["out", "in", "in", "out"][i];
                let direction = global
                    .props
                    .and_then(|p| p.get("port.direction"))
                    .unwrap_or(want);
                if direction == want {
                    found.borrow_mut()[i] = Some(global.id);
                }
            }
        })
        .register();
    while ports.borrow().contains(&None) {
        wait()?;
        ensure!(
            begin.elapsed() < Duration::from_secs(5),
            "PipeWire port registration timed out: {:?}",
            ports.borrow()
        );
    }
    let [mic, sink_port, record, call] = ports.borrow().map(Option::unwrap);
    let _mic_link = link(&core, mic, record)?;
    let _call_link = link(&core, call, sink_port)?;
    while streams.iter().any(|s| s.state() != StreamState::Streaming) {
        wait()?;
        ensure!(
            begin.elapsed() < Duration::from_secs(10),
            "PipeWire duplex links did not start"
        );
    }
    // Keep the one-shot markers and payloads out of startup buffers.
    let mut mic_ready = false;
    let mut call_ready = false;
    while !mic_ready || !call_ready {
        prime(&mut source.data.borrow_mut());
        prime(&mut player.data.borrow_mut());
        wait()?;
        let mut mic = recorder.data.borrow_mut();
        let mut call = sink.data.borrow_mut();
        mic_ready |= mic.data.contains(&PILOT);
        call_ready |= call.contains(&PILOT);
        mic.data.clear();
        call.clear();
        ensure!(
            begin.elapsed() < Duration::from_secs(12),
            "duplex warmup timed out (mic={mic_ready}, call={call_ready}, rendered mic={} call={} frames)",
            source.data.borrow().clock,
            player.data.borrow().clock,
        );
    }
    *recorder.data.borrow_mut() = Recording::default();
    *source.data.borrow_mut() = Playback::default();
    *player.data.borrow_mut() = Playback::default();
    source.data.borrow_mut().queue.extend(SYNC);
    probe.start(&mut player.data.borrow_mut());
    let length = input.length();
    // Match --offline block boundaries so resampler rounding is identical.
    let block = (input.rate / 100).max(1) as usize;
    let mut cursor = 0;
    let mut output = Vec::new();
    let mut first = None;
    loop {
        wait()?;
        ensure!(
            begin.elapsed().as_secs_f64() < length as f64 / 48000. + 15.,
            "duplex test timed out (monitor received {} frames, sink captured {}, call sync={:?}, mic sync={:?}, streams={:?})",
            probe.processed,
            probe.recording.data.len(),
            probe.recording.offset,
            recorder.data.borrow().offset,
            streams.map(|s| s.state())
        );
        let mut call = sink.data.borrow_mut();
        if !call.is_empty() {
            probe.receive(&call)?;
            call.clear();
        }
        let mut p = source.data.borrow_mut();
        ensure!(p.gaps == 0, "source underrun during test");
        let mut r = recorder.data.borrow_mut();
        if let Some(offset) = r.offset {
            if r.data.len() >= offset + length && probe.processed == length {
                let latency = r
                    .received
                    .unwrap()
                    .duration_since(first.context("unexpected microphone prefix")?);
                eprintln!(
                    "input to recorded prefix={latency:?} quantum={} frames underruns={}",
                    p.quantum, p.gaps
                );
                probe.verify(model)?;
                return Ok(r.data.drain(offset..offset + length).collect());
            }
        }
        let available = (p.clock * input.rate as usize / 48000).min(input.samples.len());
        while cursor < available {
            let end = (cursor + block).min(input.samples.len());
            if end > available {
                break;
            }
            first.get_or_insert_with(Instant::now);
            p.drained = end == input.samples.len();
            output.clear();
            pipeline.push(&input.samples[cursor..end], p.drained, &mut output)?;
            p.queue.extend(&output);
            cursor = end;
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn discarded_startup_buffers_do_not_consume_the_call() -> Result<()> {
        let input = Audio {
            rate: 48000,
            samples: vec![0.125; 24],
        };
        let mut probe = Probe::new(&input, "i10")?;
        let mut player = Playback::default();
        let mut buf = [0; 64];
        for _ in 0..3 {
            prime(&mut player);
            player.render(&mut buf);
        }
        let mut received = Vec::new();
        decode(&mut received, &buf);
        assert!(received.contains(&PILOT));
        // A final pilot buffer can still be in flight when both legs are ready.
        probe.receive(&received)?;
        player = Playback::default();
        probe.start(&mut player);
        while !player.queue.is_empty() {
            player.render(&mut buf);
            received.clear();
            decode(&mut received, &buf);
            probe.receive(&received)?;
        }
        assert_eq!(probe.processed, input.length());
        probe.verify("i10")
    }

    #[test]
    fn framing_survives_negotiation_silence_and_split_marker() {
        let mut p = Playback::default();
        let mut r = Recording::default();
        let mut buf = [0u8; 32];
        p.render(&mut buf);
        r.append(&buf);
        p.queue.extend(SYNC);
        p.queue.extend([0.125, -0.25]);
        p.drained = true;
        for _ in 0..2 {
            p.render(&mut buf);
            r.append(&buf);
        }
        let offset = r.offset.unwrap();
        assert_eq!(&r.data[offset..offset + 2], &[0.125, -0.25]);
        assert_eq!(p.gaps, 0);
    }

    #[test]
    fn caller_reaches_monitor_for_every_model() -> Result<()> {
        let input = Audio {
            rate: 22050,
            samples: (0..2531)
                .map(|i| ((i * 31 % 101) as f32 - 50.) / 256.)
                .collect(),
        };
        for model in crate::dsp::MODELS {
            let mut probe = Probe::new(&input, model)?;
            let mut caller = Playback::default();
            probe.start(&mut caller);
            probe.receive(&[0.; 67])?;
            // Split the marker and straddle both model and graph boundaries.
            for quantum in [7, 256, 480, 1024, 128].into_iter().cycle().take(25) {
                let mut buf = vec![0; 4 * quantum];
                caller.render(&mut buf);
                let mut samples = Vec::new();
                decode(&mut samples, &buf);
                probe.receive(&samples)?;
                if caller.queue.is_empty() {
                    break;
                }
            }
            assert_eq!(probe.processed, input.length());
            probe.verify(model)?;
        }
        Ok(())
    }

    #[test]
    fn damaged_call_fails_verification() -> Result<()> {
        let input = Audio {
            rate: 48000,
            samples: vec![0.1; 480],
        };
        let mut probe = Probe::new(&input, "rnnoise")?;
        probe.receive(&SYNC)?;
        assert!(probe.receive(&[0.; 480]).is_err());
        Ok(())
    }
}
