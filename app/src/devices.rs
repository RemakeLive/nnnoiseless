use crate::lang::tr;
use anyhow::{anyhow, bail, Result};
use cpal::{
    traits::{DeviceTrait, StreamTrait},
    BufferSize, Device, FromSample, Sample, SampleFormat, SizedSample, Stream, StreamConfig,
    SupportedBufferSize,
};
use crossbeam_queue::ArrayQueue;
use nnnoiseless::Resampler;
use std::sync::{
    atomic::{AtomicBool, AtomicU32, Ordering},
    Arc, Mutex,
};

pub type Queue = Arc<ArrayQueue<f32>>;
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

fn open<T: SizedSample + FromSample<f32>>(
    device: &Device,
    config: StreamConfig,
    input: bool,
    q: Queue,
    stop: Stop,
    feedback: Option<Arc<Feedback>>,
) -> Result<Stream>
where
    f32: FromSample<T>,
{
    let channels = config.channels as usize;
    let error = move |e| {
        eprintln!("{}: {e}", tr("audio"));
        if let Some(f) = &feedback {
            let what = tr(if input { "mic" } else { "sink" });
            f.report_error(format!(
                "{} ({what}): {e}.\n{}",
                tr("audio"),
                tr("disconnect")
            ));
        }
        stop.store(true, Ordering::Release);
    };
    let stream = if input {
        device.build_input_stream(
            config,
            move |data: &[T], _| {
                for frame in data.chunks_exact(channels) {
                    q.force_push(
                        frame.iter().map(|&x| f32::from_sample(x)).sum::<f32>() / channels as f32,
                    );
                }
            },
            error,
            None,
        )?
    } else {
        // Allow for the graph quantum and non-integral model hops before
        // starting (or recovering from an underrun).
        let mut primed = false;
        device.build_output_stream(
            config,
            move |data: &mut [T], _| {
                if !primed && q.len() >= (data.len() / channels + 512).min(q.capacity()) {
                    primed = true;
                }
                for frame in data.chunks_exact_mut(channels) {
                    let sample = if primed { q.pop() } else { None };
                    primed = sample.is_some();
                    frame.fill(T::from_sample(sample.unwrap_or_default().clamp(-1., 1.)));
                }
            },
            error,
            None,
        )?
    };
    stream.play()?;
    Ok(stream)
}

// ALSA may validate a different period range at build time.
fn buffer_candidates(rate: u32, supported: SupportedBufferSize) -> Vec<BufferSize> {
    let mut sizes = Vec::with_capacity(4);
    if let SupportedBufferSize::Range { min, max } = supported {
        for frames in [(rate / 100).clamp(min, max), max, min] {
            let size = BufferSize::Fixed(frames);
            if !sizes.contains(&size) {
                sizes.push(size);
            }
        }
    }
    sizes.push(BufferSize::Default);
    sizes
}

pub fn try_in_order<C, T>(
    candidates: impl IntoIterator<Item = C>,
    mut open: impl FnMut(C) -> Result<T>,
    empty_error: &'static str,
) -> Result<T> {
    let mut last_error = None;
    for candidate in candidates {
        match open(candidate) {
            Ok(value) => return Ok(value),
            Err(error) => last_error = Some(error),
        }
    }
    Err(last_error.unwrap_or_else(|| anyhow!(empty_error)))
}

pub fn start(
    device: Device,
    input: bool,
    stop: Stop,
    feedback: Option<Arc<Feedback>>,
) -> Result<(Stream, Queue, u32)> {
    let spec = if input {
        device.default_input_config()?
    } else {
        device.default_output_config()?
    };
    let config: StreamConfig = spec.into();
    let rate = config.sample_rate;
    let build_and_play = |config: StreamConfig| {
        // The queue must outlast several periods of whichever buffer size
        // actually opens: a large fallback buffer would otherwise overflow
        // a queue sized for the preferred 10ms period.
        let frames = match config.buffer_size {
            BufferSize::Fixed(n) => n as usize,
            BufferSize::Default => rate as usize / 50,
        };
        let queue = Arc::new(ArrayQueue::new((frames * 4).max(4096)));
        macro_rules! dispatch {
            ($($variant:ident:$ty:ty),*)=>{match spec.sample_format(){
                $(SampleFormat::$variant=>open::<$ty>(&device,config,input,queue.clone(),stop.clone(),feedback.clone()).map(|stream|(stream,queue)),)*
                other=>bail!("{}: {other}", tr("format"))
            }}
        }
        dispatch!(F32:f32,F64:f64,I8:i8,I16:i16,I24:cpal::I24,I32:i32,I64:i64,U8:u8,U16:u16,U24:cpal::U24,U32:u32,U64:u64)
    };
    let configs = buffer_candidates(rate, *spec.buffer_size())
        .into_iter()
        .map(|buffer_size| StreamConfig {
            buffer_size,
            ..config
        });
    let (stream, queue) = try_in_order(configs, build_and_play, tr("audio"))?;
    Ok((stream, queue, rate))
}

pub struct Monitor {
    _stream: Option<Stream>,
    queue: Queue,
    converter: Option<Resampler>,
    scratch: Vec<f32>,
}
impl Monitor {
    pub fn new(device: Device, stop: Stop, feedback: Option<Arc<Feedback>>) -> Result<Self> {
        let (stream, queue, rate) = start(device, false, stop, feedback)?;
        Ok(Self {
            _stream: Some(stream),
            queue,
            converter: (rate != 48000).then(|| Resampler::new(48000., rate as f64, 1)),
            scratch: Vec::new(),
        })
    }
    // Test the same monitor queue without requiring a sound card.
    pub fn verification(frames: usize) -> Self {
        Self {
            _stream: None,
            queue: Arc::new(ArrayQueue::new(frames)),
            converter: None,
            scratch: Vec::new(),
        }
    }
    pub fn recorded(&self) -> Vec<f32> {
        std::iter::from_fn(|| self.queue.pop()).collect()
    }
    pub fn send(&mut self, samples: &[f32]) {
        let data = if let Some(c) = &mut self.converter {
            self.scratch.clear();
            c.process(samples, &mut self.scratch);
            &self.scratch[..]
        } else {
            samples
        };
        for &x in data {
            self.queue.force_push(x);
        }
    }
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
fn buffer_ladder_prefers_ten_ms_then_distinct_endpoints_then_default() {
    use BufferSize::{Default, Fixed};
    use SupportedBufferSize::{Range, Unknown};
    let sizes = |min, max| buffer_candidates(48000, Range { min, max });
    assert_eq!(
        sizes(128, 1024),
        [Fixed(480), Fixed(1024), Fixed(128), Default]
    );
    assert_eq!(sizes(512, 1024), [Fixed(512), Fixed(1024), Default]);
    assert_eq!(sizes(64, 256), [Fixed(256), Fixed(64), Default]);
    assert_eq!(sizes(1024, 1024), [Fixed(1024), Default]);
    assert_eq!(buffer_candidates(48000, Unknown), [Default]);
}

#[test]
fn retries_stop_at_first_success_or_return_last_error() {
    let mut attempts = Vec::new();
    let result = try_in_order(
        1..=3,
        |n| {
            attempts.push(n);
            if n == 1 {
                bail!("busy");
            }
            Ok(n)
        },
        "empty",
    );
    assert_eq!(result.unwrap(), 2);
    assert_eq!(attempts, [1, 2]);
    let failed = try_in_order(
        ["busy", "unavailable"],
        |message| -> Result<()> { bail!(message) },
        "empty",
    );
    assert_eq!(failed.unwrap_err().to_string(), "unavailable");
}
