//! Microphone capture and monitoring through cpal.
//!
//! The audio callbacks only move samples through lock-free rings. Everything else runs on
//! the thread that called [`LiveHost::capture`].

use crate::cables::is_cable;
use cpal::{
    traits::{DeviceTrait, HostTrait, StreamTrait},
    BufferSize, ErrorKind, FromSample, SampleFormat, SizedSample, StreamConfig,
    SupportedBufferSize, SupportedStreamConfig, SupportedStreamConfigRange,
};
use gui_core::{Device, Devices, Error, LiveHost, OnBlock, Playback, STREAM_RATE};
use nnnoiseless::Resampler;
use rtrb::{Consumer, Producer, RingBuffer};
use std::{
    sync::{
        atomic::{AtomicBool, Ordering},
        mpsc, Arc,
    },
    time::Duration,
};

/// Room for a slow model load without losing audio.
const CAPTURE_SECONDS: f32 = 1.0;
/// Playback starts with this much queued, and never lets more than the maximum pile up.
const PLAY_AHEAD_SECONDS: f32 = 0.03;
const PLAY_MAX_SECONDS: f32 = 0.15;
const POLL: Duration = Duration::from_millis(3);

/// The default sound system of the platform.
pub struct CpalHost;

fn error(what: &str, e: cpal::Error) -> Error {
    Error::Io(format!("{what}: {e}"))
}

/// Runs an expression with `T` bound to the sample type of a format.
macro_rules! with_sample_type {
    ($format:expr, $T:ident => $body:expr) => {
        match $format {
            SampleFormat::I8 => {
                type $T = i8;
                $body
            }
            SampleFormat::I16 => {
                type $T = i16;
                $body
            }
            SampleFormat::I24 => {
                type $T = cpal::I24;
                $body
            }
            SampleFormat::I32 => {
                type $T = i32;
                $body
            }
            SampleFormat::U8 => {
                type $T = u8;
                $body
            }
            SampleFormat::U16 => {
                type $T = u16;
                $body
            }
            SampleFormat::F32 => {
                type $T = f32;
                $body
            }
            SampleFormat::F64 => {
                type $T = f64;
                $body
            }
            other => Err(Error::Invalid(format!("Unsupported sample format {other}"))),
        }
    };
}

/// Prefers the stream rate, which avoids resampling, over the device default.
fn choose(
    default: SupportedStreamConfig,
    mut supported: impl Iterator<Item = SupportedStreamConfigRange>,
) -> SupportedStreamConfig {
    if default.sample_rate() == STREAM_RATE {
        return default;
    }
    supported
        .find_map(|range| {
            let same = range.channels() == default.channels()
                && range.sample_format() == default.sample_format();
            same.then(|| range.try_with_sample_rate(STREAM_RATE))?
        })
        .unwrap_or(default)
}

/// Asks for 10 ms blocks. Sound servers otherwise buffer up to two seconds.
fn low_latency(config: &SupportedStreamConfig) -> StreamConfig {
    let mut stream = config.config();
    let frames = config.sample_rate() / 100;
    stream.buffer_size = match *config.buffer_size() {
        SupportedBufferSize::Range { min, max } if min <= max => {
            BufferSize::Fixed(frames.clamp(min, max))
        }
        _ => BufferSize::Default,
    };
    stream
}

fn find(device: &Device, default: Option<cpal::Device>, what: &str) -> Result<cpal::Device, Error> {
    let id = |d: &cpal::Device| d.id().map(|id| id.to_string()).unwrap_or_default();
    if device.id.is_none() && default.as_ref().is_some_and(|d| is_cable(&id(d))) {
        // Following it would send our own output back to us.
        return Err(Error::Invalid(format!(
            "{what}: the system default is a virtual cable. Choose a real device"
        )));
    }
    match &device.id {
        None => default,
        Some(id) => id
            .parse()
            .ok()
            .and_then(|id| cpal::default_host().device_by_id(&id)),
    }
    .ok_or_else(|| Error::Io(format!("{what} \"{}\" is not available", device.name)))
}

/// Plays on `to`, which is opened the first time there is something to play.
fn play_on(
    sink: &mut Option<Output>,
    to: &Device,
    samples: &[f32],
    errors: &mpsc::Sender<Error>,
) -> Result<(), Error> {
    if samples.is_empty() {
        return Ok(());
    }
    if sink.is_none() {
        *sink = Some(Output::open(to, errors.clone())?);
    }
    if let Some(sink) = sink {
        sink.write(samples);
    }
    Ok(())
}

/// Forwards only the errors that end a stream.
fn report(sender: mpsc::Sender<Error>, what: &'static str) -> impl FnMut(cpal::Error) + Send {
    move |e| {
        let harmless = matches!(
            e.kind(),
            ErrorKind::Xrun | ErrorKind::RealtimeDenied | ErrorKind::DeviceChanged
        );
        if !harmless {
            let _ = sender.send(error(what, e));
        }
    }
}

struct Input {
    _stream: cpal::Stream,
    ring: Consumer<f32>,
    lost: Arc<AtomicBool>,
    resampler: Option<Resampler>,
    raw: Vec<f32>,
}

impl Input {
    fn open(device: &Device, errors: mpsc::Sender<Error>) -> Result<Self, Error> {
        let device = find(
            device,
            cpal::default_host().default_input_device(),
            "Microphone",
        )?;
        let fail = |e| error("Microphone", e);
        let config = choose(
            device.default_input_config().map_err(fail)?,
            device.supported_input_configs().map_err(fail)?,
        );
        let rate = config.sample_rate();
        let (producer, ring) = RingBuffer::new((rate as f32 * CAPTURE_SECONDS) as usize);
        let lost = Arc::new(AtomicBool::new(false));
        let on_error = report(errors, "Microphone");
        let stream = with_sample_type!(config.sample_format(), T => {
            let callback = capture_callback::<T>(producer, config.channels(), Arc::clone(&lost));
            device
                .build_input_stream(low_latency(&config), callback, on_error, None)
                .map_err(fail)
        })?;
        stream.play().map_err(fail)?;
        Ok(Self {
            _stream: stream,
            ring,
            lost,
            resampler: (rate != STREAM_RATE)
                .then(|| Resampler::new(rate as f64, STREAM_RATE as f64, 1)),
            raw: Vec::new(),
        })
    }

    /// Appends everything captured since the last call.
    fn read(&mut self, out: &mut Vec<f32>) {
        self.raw.clear();
        while let Ok(sample) = self.ring.pop() {
            self.raw.push(sample);
        }
        match &mut self.resampler {
            Some(resampler) => resampler.process(&self.raw, out),
            None => out.extend_from_slice(&self.raw),
        }
    }
}

fn capture_callback<T>(
    mut ring: Producer<f32>,
    channels: u16,
    lost: Arc<AtomicBool>,
) -> impl FnMut(&[T], &cpal::InputCallbackInfo) + Send
where
    T: SizedSample,
    f32: FromSample<T>,
{
    let channels = channels as usize;
    move |data, _| {
        for frame in data.chunks_exact(channels) {
            let sum: f32 = frame.iter().map(|&s| f32::from_sample_(s)).sum();
            // A driver glitch must not reach the recurrent state of a model.
            let mono = sum / channels as f32;
            let mono = if mono.is_finite() { mono } else { 0.0 };
            if ring.push(mono).is_err() {
                lost.store(true, Ordering::Relaxed);
            }
        }
    }
}

struct Output {
    _stream: cpal::Stream,
    ring: Producer<f32>,
    resampler: Option<Resampler>,
    converted: Vec<f32>,
}

impl Output {
    fn open(device: &Device, errors: mpsc::Sender<Error>) -> Result<Self, Error> {
        let device = find(
            device,
            cpal::default_host().default_output_device(),
            "Output",
        )?;
        let fail = |e| error("Output", e);
        let config = choose(
            device.default_output_config().map_err(fail)?,
            device.supported_output_configs().map_err(fail)?,
        );
        let rate = config.sample_rate();
        let (ring, consumer) = RingBuffer::new(rate as usize);
        let on_error = report(errors, "Output");
        let stream = with_sample_type!(config.sample_format(), T => {
            let callback = playback_callback::<T>(consumer, config.channels(), rate);
            device
                .build_output_stream(low_latency(&config), callback, on_error, None)
                .map_err(fail)
        })?;
        stream.play().map_err(fail)?;
        Ok(Self {
            _stream: stream,
            ring,
            resampler: (rate != STREAM_RATE)
                .then(|| Resampler::new(STREAM_RATE as f64, rate as f64, 1)),
            converted: Vec::new(),
        })
    }

    fn write(&mut self, samples: &[f32]) {
        let samples = match &mut self.resampler {
            Some(resampler) => {
                self.converted.clear();
                resampler.process(samples, &mut self.converted);
                &self.converted
            }
            None => samples,
        };
        for &sample in samples {
            // The callback keeps the ring short, so it only fills if playback stalled.
            if self.ring.push(sample).is_err() {
                break;
            }
        }
    }
}

fn playback_sample<T: SizedSample + FromSample<f32>>(sample: f32) -> T {
    let maximum = if T::FORMAT == SampleFormat::I24 {
        8_388_607.0 / 8_388_608.0
    } else {
        1.0
    };
    T::from_sample_(sample.clamp(-1.0, maximum))
}

fn playback_callback<T>(
    mut ring: Consumer<f32>,
    channels: u16,
    rate: u32,
) -> impl FnMut(&mut [T], &cpal::OutputCallbackInfo) + Send
where
    T: SizedSample + FromSample<f32>,
{
    let channels = channels as usize;
    let ahead = (rate as f32 * PLAY_AHEAD_SECONDS) as usize;
    let max = (rate as f32 * PLAY_MAX_SECONDS) as usize;
    let mut playing = false;
    move |data, _| {
        let needed = data.len() / channels;
        let queued = ring.slots();
        if queued > max + needed {
            // The two sound cards drift apart. Drop the excess instead of adding delay.
            for _ in 0..queued - ahead - needed {
                let _ = ring.pop();
            }
        }
        playing |= queued >= ahead + needed;
        for frame in data.chunks_exact_mut(channels) {
            let sample = if playing { ring.pop().ok() } else { None };
            playing &= sample.is_some();
            // Clip here, because monitoring is the only path without a file format.
            frame.fill(playback_sample::<T>(sample.unwrap_or(0.0)));
        }
    }
}

fn list(devices: impl Iterator<Item = cpal::Device>) -> Vec<Device> {
    devices
        .filter_map(|d| {
            Some(Device {
                id: Some(d.id().ok()?.to_string()),
                name: d.to_string(),
            })
        })
        // They have their own controls, and a wrong pick would feed back.
        .filter(|d| !d.id.as_deref().is_some_and(is_cable))
        .collect()
}

impl LiveHost for CpalHost {
    fn devices(&self) -> Result<Devices, Error> {
        #[cfg(target_os = "linux")]
        crate::ensure_cookie();
        let host = cpal::default_host();
        let fail = |e| error("Sound devices", e);
        Ok(Devices {
            inputs: list(host.input_devices().map_err(fail)?),
            outputs: list(host.output_devices().map_err(fail)?),
        })
    }

    fn capture(&self, input: &Device, output: &Device, on_block: OnBlock<'_>) -> Result<(), Error> {
        #[cfg(target_os = "linux")]
        crate::ensure_cookie();
        let (sender, errors) = mpsc::channel();
        let mut source = Input::open(input, sender.clone())?;
        let (mut listen, mut cable) = (None, None);
        let (mut block, mut play) = (Vec::new(), Playback::default());
        loop {
            if let Ok(error) = errors.try_recv() {
                return Err(error);
            }
            block.clear();
            play.listen.clear();
            play.cable.clear();
            source.read(&mut block);
            let lost = source.lost.swap(false, Ordering::Relaxed);
            if on_block(&block, &mut play, lost)?.is_break() {
                return Ok(());
            }
            play_on(&mut listen, output, &play.listen, &sender)?;
            match &play.cable_to {
                Some(to) => play_on(&mut cable, to, &play.cable, &sender)?,
                None => cable = None,
            }
            if block.is_empty() {
                std::thread::sleep(POLL);
            }
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn i24_playback_saturates_at_positive_full_scale() {
        assert_eq!(
            playback_sample::<cpal::I24>(2.0),
            cpal::I24::new(8_388_607).unwrap()
        );
        assert_eq!(
            playback_sample::<cpal::I24>(-2.0),
            cpal::I24::new(-8_388_608).unwrap()
        );
    }

    #[test]
    fn capture_downmixes_and_reports_lost_audio() {
        let (producer, mut ring) = RingBuffer::new(2);
        let lost = Arc::new(AtomicBool::new(false));
        let mix = |frame: [f32; 2]| (frame[0] + frame[1]) / 2.0;
        let mut callback = capture_callback::<f32>(producer, 2, Arc::clone(&lost));
        let info = || {
            let now = cpal::StreamInstant::new(0, 0);
            cpal::InputCallbackInfo::new(cpal::InputStreamTimestamp {
                callback: now,
                capture: now,
            })
        };
        callback(&[0.2, 0.4, f32::NAN, 0.0], &info());
        assert_eq!(ring.pop(), Ok(mix([0.2, 0.4])));
        assert_eq!(ring.pop(), Ok(0.0));
        assert!(!lost.load(Ordering::Relaxed));
        callback(&[0.0; 6], &info());
        assert!(lost.load(Ordering::Relaxed));
    }
}
