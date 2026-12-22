use crate::lang::tr;
use anyhow::{bail, Result};
use cpal::{
    traits::{DeviceTrait, StreamTrait},
    Device, FromSample, Sample, SampleFormat, SizedSample, Stream, StreamConfig,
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
    let mut config: StreamConfig = spec.into();
    let rate = config.sample_rate;
    if let SupportedBufferSize::Range { min, max } = *spec.buffer_size() {
        config.buffer_size = cpal::BufferSize::Fixed((rate / 100).clamp(min, max));
    }
    let queue = Arc::new(ArrayQueue::new((rate as usize / 25).max(4096)));
    macro_rules! dispatch {
        ($($variant:ident:$ty:ty),*)=>{match spec.sample_format(){
            $(SampleFormat::$variant=>open::<$ty>(&device,config,input,queue.clone(),stop.clone(),feedback.clone()),)*
            other=>bail!("{}: {other}", tr("format"))
        }}
    }
    let stream = dispatch!(F32:f32,F64:f64,I8:i8,I16:i16,I24:cpal::I24,I32:i32,I64:i64,U8:u8,U16:u16,U24:cpal::U24,U32:u32,U64:u64)?;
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
