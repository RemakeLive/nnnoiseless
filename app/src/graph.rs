use crate::{
    devices::{self, Feedback, Monitor, Stop},
    dsp::Pipeline,
    lang::tr,
    Audio,
};
use anyhow::{bail, ensure, Context, Result};
use cpal::traits::HostTrait;
use pipewire as pw;
use pw::{
    properties::properties,
    spa,
    stream::{Stream, StreamBox, StreamFlags, StreamListener, StreamState},
};
use spa::{
    pod::{serialize::PodSerializer, Object, Pod, Value},
    utils::Direction,
};
use std::{
    cell::RefCell,
    collections::VecDeque,
    rc::Rc,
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

fn connect(stream: &Stream, direction: Direction) -> Result<()> {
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
    let flags = StreamFlags::MAP_BUFFERS;
    stream.connect(
        direction,
        None,
        flags,
        &mut [Pod::from_bytes(&bytes).context(tr("invalid"))?],
    )?;
    Ok(())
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

fn playback(stream: StreamBox<'_>) -> Result<Endpoint<'_, Playback>> {
    let play = Rc::new(RefCell::new(Playback::default()));
    let listener = stream
        .add_local_listener_with_user_data(play.clone())
        .process(|s, state| {
            let Some(mut buf) = s.dequeue_buffer() else {
                return;
            };
            let requested = buf.requested() as usize;
            let Some(data) = buf.datas_mut().first_mut() else {
                return;
            };
            let Some(bytes) = data.data() else { return };
            let n = (if requested == 0 { 480 } else { requested }).min(bytes.len() / 4);
            state.borrow_mut().render(&mut bytes[..4 * n]);
            let chunk = data.chunk_mut();
            *chunk.offset_mut() = 0;
            *chunk.stride_mut() = 4;
            *chunk.size_mut() = (4 * n) as u32;
        })
        .register()?;
    connect(&stream, Direction::Output)?;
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
        .process(move |s, r| {
            let Some(mut buf) = s.dequeue_buffer() else {
                return;
            };
            let Some(d) = buf.datas_mut().first_mut() else {
                return;
            };
            let start = d.chunk().offset() as usize;
            let end = start.saturating_add(d.chunk().size() as usize);
            if let Some(bytes) = d.data().and_then(|b| b.get(start..end)) {
                append(&mut r.borrow_mut(), bytes);
            }
        })
        .register()?;
    connect(&stream, Direction::Input)?;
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
            "node.virtual"=>"true","node.latency"=>latency,"audio.channels"=>"1","audio.position"=>"[ MONO ]",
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
            "node.latency"=>latency,"audio.channels"=>"1","audio.position"=>"[ MONO ]",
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
    monitor: Monitor,
    clean: Vec<f32>,
}
impl Output {
    fn new(model: &str, monitor: Monitor) -> Result<Self> {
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

pub enum MonitorTarget {
    Off,
    SystemDefault,
    Device(Vec<cpal::Device>),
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

pub fn live(
    input: Option<Vec<cpal::Device>>,
    devices: Vec<VirtualDevice>,
    model: &str,
    stop: Stop,
    feedback: Arc<Feedback>,
) -> Result<()> {
    ensure!(!devices.is_empty(), tr("empty"));
    let mut capture = if devices.iter().any(|d| matches!(d.kind, Kind::Mic)) {
        let opened = devices::try_in_order(
            input.unwrap_or_default(),
            |device| devices::start(device, true, stop.clone(), Some(feedback.clone())),
            tr("no_input"),
        );
        match opened {
            Ok((stream, queue, rate)) => Some((stream, queue, Pipeline::new(model, rate)?)),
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
    pw::init();
    let main = pw::main_loop::MainLoopRc::new(None)?;
    let context = pw::context::ContextRc::new(&main, None)?;
    let core = context.connect_rc(None).context(tr("connect"))?;
    let mut sources = Vec::new();
    let mut sinks = Vec::new();
    for VirtualDevice { slot, name, kind } in devices {
        match kind {
            Kind::Mic => {
                let id = format!("denoise-tray.mic{slot}");
                sources.push((slot - 1, named_microphone(&core, LIVE_LATENCY, &id, &name)?));
            }
            Kind::Sink(target) => {
                let variants = match target {
                    MonitorTarget::Off => None,
                    MonitorTarget::SystemDefault => cpal::default_host()
                        .default_output_device()
                        .map(|device| vec![device]),
                    MonitorTarget::Device(group) => Some(group),
                };
                let id = format!("denoise-tray.sink{slot}");
                let sink = named_sink(&core, LIVE_LATENCY, &id, &name)?;
                // Monitoring is best-effort: the virtual sink must exist even
                // when the physical output is missing or fails to open.
                // Surface the failure once and keep the rest of the graph.
                let monitor = variants.and_then(|group| {
                    match devices::try_in_order(
                        group,
                        |device| Monitor::new(device, stop.clone(), Some(feedback.clone())),
                        tr("no_output"),
                    ) {
                        Ok(monitor) => Some(monitor),
                        Err(e) => {
                            let message = format!("{}: {e:#}", tr("no_output"));
                            eprintln!("{message}");
                            feedback.report_error(message);
                            None
                        }
                    }
                });
                sinks.push((slot - 1, sink, Pipeline::new(model, 48000)?, monitor));
            }
        }
    }
    let mut block = Vec::new();
    let mut clean = Vec::new();
    while !stop.load(Ordering::Acquire) {
        main.loop_().iterate(pw::loop_::Timeout::Finite(PERIOD));
        let mut level = None;
        for (_, source) in &sources {
            check(&source.stream)?;
        }
        // The sink runs even when no microphone samples are available.
        for (index, sink, pipeline, monitor) in &mut sinks {
            check(&sink.stream)?;
            let mut samples = sink.data.borrow_mut();
            if !samples.is_empty() {
                clean.clear();
                pipeline.push(&samples, false, &mut clean)?;
                feedback.activity[*index].store(true, Ordering::Relaxed);
                if !clean.is_empty() {
                    level = Some(rms(&clean).max(level.unwrap_or(0.)));
                }
                if let Some(monitor) = monitor {
                    monitor.send(&clean);
                }
                samples.clear();
            }
        }
        if let Some((_, queue, pipeline)) = &mut capture {
            block.clear();
            while let Some(x) = queue.pop() {
                block.push(x);
            }
            if !block.is_empty() {
                clean.clear();
                pipeline.push(&block, false, &mut clean)?;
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
                        feedback.activity[*index].store(true, Ordering::Relaxed);
                    }
                }
            }
        }
        if let Some(level) = level {
            feedback.level.store(level.to_bits(), Ordering::Relaxed);
        }
    }
    Ok(())
}

// Explicit links keep verification off default hardware and independent of
// session-manager autoconnect policy. Both endpoints expose one mono port.
fn link(core: &pw::core::Core, from: u32, to: u32) -> Result<pw::link::Link> {
    Ok(core.create_object(
        "link-factory",
        &properties! {
            "link.output.port"=>from.to_string(),
            "link.input.port"=>to.to_string()
        },
    )?)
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
            output: Output::new(model, Monitor::verification(audio.len() + 1))?,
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
                "node.autoconnect"=>"false","node.dont-fallback"=>"true","node.latency"=>TEST_LATENCY,
                "adapter.auto-port-config"=>PORTS
            },
        )?,
        Recording::append,
    )?;
    let player = playback(StreamBox::new(
        &client,
        "denoise-tray caller",
        properties! {
            "media.type"=>"Audio","media.category"=>"Playback","target.object"=>SINK,
            "node.autoconnect"=>"false","node.dont-fallback"=>"true","node.latency"=>TEST_LATENCY,
            "adapter.auto-port-config"=>PORTS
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
                found.borrow_mut()[i] = Some(global.id);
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
    source.data.borrow_mut().clock = 0;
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
            "duplex test timed out (monitor received {} frames)",
            probe.processed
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
