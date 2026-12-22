use crate::{
    devices::{self, Monitor, Stop},
    dsp::Pipeline,
    Audio,
};
use anyhow::{bail, ensure, Context, Result};
use pipewire as pw;
use pw::{
    properties::properties,
    spa,
    stream::{Stream, StreamBox, StreamFlags, StreamState},
};
use spa::{
    pod::{serialize::PodSerializer, Object, Pod, Value},
    utils::Direction,
};
use std::{
    cell::RefCell,
    collections::VecDeque,
    rc::Rc,
    sync::atomic::Ordering,
    time::{Duration, Instant},
};

const NAME: &str = "denoise-tray.source";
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
    .map_err(|_| anyhow::anyhow!("SPA format serialization failed"))?
    .0
    .into_inner();
    let mut flags = StreamFlags::MAP_BUFFERS;
    if direction == Direction::Input {
        flags |= StreamFlags::AUTOCONNECT;
    }
    stream.connect(
        direction,
        None,
        flags,
        &mut [Pod::from_bytes(&bytes).context("invalid SPA format")?],
    )?;
    Ok(())
}
fn check(s: &Stream) -> Result<()> {
    match s.state() {
        StreamState::Error(e) => bail!("PipeWire stream failed: {e}"),
        StreamState::Unconnected => bail!("PipeWire disconnected"),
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
        if !self.started && (self.queue.len() >= self.quantum + 512 || self.drained) {
            self.started = true;
        }
        if self.started && self.queue.len() < self.quantum && !self.drained {
            self.gaps += 1;
            self.started = false;
        }
        for frame in bytes.chunks_exact_mut(4) {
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
        let from = self.data.len().saturating_sub(SYNC.len());
        self.data.extend(
            bytes
                .chunks_exact(4)
                .map(|b| f32::from_le_bytes(b.try_into().unwrap())),
        );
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

pub fn test(input: Audio, pipeline: Pipeline) -> Result<Vec<f32>> {
    run(pipeline, Some(input), None, None, Stop::default())
}
pub fn live(
    input: cpal::Device,
    output: Option<cpal::Device>,
    model: &str,
    stop: Stop,
) -> Result<()> {
    let (_capture, queue, rate) = devices::start(input, true, stop.clone())?;
    let monitor = output.map(|d| Monitor::new(d, stop.clone())).transpose()?;
    run(
        Pipeline::new(model, rate)?,
        None,
        Some(queue),
        monitor,
        stop,
    )?;
    Ok(())
}

fn run(
    mut pipeline: Pipeline,
    file: Option<Audio>,
    mic: Option<devices::Queue>,
    mut monitor: Option<Monitor>,
    stop: Stop,
) -> Result<Vec<f32>> {
    pw::init();
    let main = pw::main_loop::MainLoopRc::new(None)?;
    let context = pw::context::ContextRc::new(&main, None)?;
    let core = context.connect_rc(None).context("connect to PipeWire")?;
    let source = StreamBox::new(
        &core,
        "Denoised Microphone",
        properties! {
            "media.type"=>"Audio","media.category"=>"Capture","media.role"=>"Communication",
            "media.class"=>"Audio/Source","node.name"=>NAME,"node.description"=>"Denoised Microphone",
            "node.virtual"=>"true","node.latency"=>"480/48000","audio.channels"=>"1","audio.position"=>"[ MONO ]",
            "priority.session"=>"1"
        },
    )?;
    // Without RT_PROCESS both listeners run on this main loop.
    let play = Rc::new(RefCell::new(Playback::default()));
    let _producer = source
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
    connect(&source, Direction::Output)?;
    let wait = || main.loop_().iterate(pw::loop_::Timeout::Finite(PERIOD));
    let begin = Instant::now();
    while source.state() == StreamState::Connecting {
        wait();
        ensure!(
            begin.elapsed() < Duration::from_secs(5),
            "source registration timed out"
        );
    }
    check(&source)?;
    eprintln!("Denoised Microphone node={}", source.node_id());
    let record = Rc::new(RefCell::new(Recording::default()));
    let recorder;
    let _consumer;
    if file.is_some() {
        recorder = StreamBox::new(
            &core,
            "denoise-tray verification",
            properties! {
                "media.type"=>"Audio","media.category"=>"Capture","target.object"=>NAME,
                "node.dont-fallback"=>"true","node.latency"=>"480/48000"
            },
        )?;
        _consumer = recorder
            .add_local_listener_with_user_data(record.clone())
            .process(|s, r| {
                let Some(mut buf) = s.dequeue_buffer() else {
                    return;
                };
                let Some(d) = buf.datas_mut().first_mut() else {
                    return;
                };
                let start = d.chunk().offset() as usize;
                let end = start + d.chunk().size() as usize;
                if let Some(bytes) = d.data().and_then(|b| b.get(start..end)) {
                    r.borrow_mut().append(bytes);
                }
            })
            .register()?;
        connect(&recorder, Direction::Input)?;
        while recorder.state() != StreamState::Streaming || source.state() != StreamState::Streaming
        {
            wait();
            check(&recorder)?;
            check(&source)?;
            ensure!(
                begin.elapsed() < Duration::from_secs(10),
                "recorder did not link to {NAME} (check session manager)"
            );
        }
        let mut p = play.borrow_mut();
        p.clock = 0;
        p.queue.extend(SYNC);
    }
    let mut cursor = 0;
    let mut block = Vec::new();
    let mut output = Vec::new();
    let mut first = None;
    while !stop.load(Ordering::Acquire) {
        wait();
        check(&source)?;
        let mut p = play.borrow_mut();
        output.clear();
        if let Some(audio) = &file {
            let length = audio.length();
            ensure!(
                begin.elapsed().as_secs_f64() < length as f64 / 48000. + 15.,
                "virtual microphone capture timed out"
            );
            ensure!(p.gaps == 0, "source underrun during test");
            let mut r = record.borrow_mut();
            if let Some(offset) = r.offset {
                if r.data.len() >= offset + length {
                    let latency = r.received.unwrap().duration_since(first.unwrap());
                    eprintln!(
                        "input to recorded prefix={latency:?} quantum={} frames underruns={}",
                        p.quantum, p.gaps
                    );
                    return Ok(r.data.drain(offset..offset + length).collect());
                }
            }
            // The graph clock paces the synthetic device, including non-48k WAVs.
            let end = (p.clock * audio.rate as usize / 48000).min(audio.samples.len());
            if end == cursor {
                continue;
            }
            first.get_or_insert_with(Instant::now);
            p.drained = end == audio.samples.len();
            pipeline.push(&audio.samples[cursor..end], p.drained, &mut output)?;
            cursor = end;
        } else if let Some(q) = &mic {
            block.clear();
            while let Some(x) = q.pop() {
                block.push(x);
            }
            if block.is_empty() {
                continue;
            }
            pipeline.push(&block, false, &mut output)?;
            if let Some(m) = &mut monitor {
                m.send(&output);
            }
            // Retain only recent speech while nobody has opened the source.
            let excess =
                (p.queue.len() + output.len()).saturating_sub((p.quantum * 2 + 512).max(1440));
            let discard = excess.min(p.queue.len());
            p.queue.drain(..discard);
        }
        p.queue.extend(&output);
    }
    Ok(Vec::new())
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
}
