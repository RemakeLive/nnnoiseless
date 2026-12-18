use std::fs::File;
use std::io::{BufReader, BufWriter, Read, Seek, Write};
use std::path::Path;

use anyhow::{anyhow, Context, Error};
use clap::{arg, crate_version, Command};
use hound::{SampleFormat, WavReader, WavSpec, WavWriter};

use nnnoiseless::{ChannelLink, DenoiseParams, DenoiseState, MultiDenoiser, Resampler, RnnModel};

const FRAME_SIZE: usize = DenoiseState::FRAME_SIZE;
const DENOISER_RATE: f64 = 48_000.0;

/// Reads interleaved samples from a source, a whole frame at a time.
///
/// The previous version of this handed out one sample at a time through a `Box<dyn Trait>`,
/// which meant a virtual call per sample. Batching at frame granularity removes ~480 indirect
/// calls per frame.
trait FrameSource {
    /// Fills `out` with up to `out.len()` interleaved samples, returning how many were written.
    fn read_frame(&mut self, out: &mut [f32]) -> Result<usize, Error>;
}

/// Pulls samples from an iterator and resamples them to 48kHz if necessary.
struct SampleReader<I> {
    samples: I,
    channels: usize,
    resampler: Option<Resampler>,
    /// Resampled output waiting to be handed out.
    ready: Vec<f32>,
    ready_pos: usize,
    /// Staging area for input handed to the resampler.
    staging: Vec<f32>,
    exhausted: bool,
}

/// How many input frames to hand the resampler at a time.
const RESAMPLE_CHUNK_FRAMES: usize = 2048;

impl<I: Iterator<Item = Result<f32, Error>>> SampleReader<I> {
    fn new(samples: I, channels: usize, sample_rate: f64) -> SampleReader<I> {
        let resampler = if (sample_rate - DENOISER_RATE).abs() > f64::EPSILON {
            Some(Resampler::to_denoiser_rate(sample_rate, channels))
        } else {
            None
        };
        SampleReader {
            samples,
            channels,
            resampler,
            ready: Vec::new(),
            ready_pos: 0,
            staging: Vec::with_capacity(RESAMPLE_CHUNK_FRAMES * channels),
            exhausted: false,
        }
    }

    /// Tops up `ready`, returning false once the source is finished and drained.
    fn refill(&mut self) -> Result<bool, Error> {
        if self.ready_pos < self.ready.len() {
            return Ok(true);
        }
        self.ready.clear();
        self.ready_pos = 0;

        while self.ready.is_empty() {
            if self.exhausted {
                return Ok(false);
            }

            self.staging.clear();
            for _ in 0..(RESAMPLE_CHUNK_FRAMES * self.channels) {
                match self.samples.next() {
                    Some(Ok(s)) => self.staging.push(s),
                    Some(Err(e)) => return Err(e),
                    None => {
                        self.exhausted = true;
                        break;
                    }
                }
            }
            if !self.staging.len().is_multiple_of(self.channels) {
                return Err(anyhow!(
                    "Unexpected end of input (expected a multiple of {} samples)",
                    self.channels
                ));
            }

            match self.resampler.as_mut() {
                None => std::mem::swap(&mut self.ready, &mut self.staging),
                Some(r) => {
                    r.process(&self.staging, &mut self.ready);
                    if self.exhausted {
                        r.flush(&mut self.ready);
                    }
                }
            }
        }
        Ok(true)
    }
}

impl<I: Iterator<Item = Result<f32, Error>>> FrameSource for SampleReader<I> {
    fn read_frame(&mut self, out: &mut [f32]) -> Result<usize, Error> {
        let mut written = 0;
        while written < out.len() {
            if !self.refill()? {
                break;
            }
            let available = self.ready.len() - self.ready_pos;
            let take = available.min(out.len() - written);
            out[written..(written + take)]
                .copy_from_slice(&self.ready[self.ready_pos..(self.ready_pos + take)]);
            self.ready_pos += take;
            written += take;
        }
        Ok(written)
    }
}

// TODO: support either endianness
struct RawSampleIter<R: Read> {
    reader: R,
    // Bulk-read buffer: two `read` calls per sample would otherwise dominate
    // the cost of piping raw PCM through the CLI.
    buf: [u8; 8192],
    len: usize,
    pos: usize,
    eof: bool,
}

impl<R: Read> RawSampleIter<R> {
    fn new(reader: R) -> Self {
        Self {
            reader,
            buf: [0; 8192],
            len: 0,
            pos: 0,
            eof: false,
        }
    }
}

impl<R: Read> Iterator for RawSampleIter<R> {
    type Item = Result<f32, Error>;

    fn next(&mut self) -> Option<Result<f32, Error>> {
        if self.pos + 2 > self.len {
            if self.eof {
                if self.pos < self.len {
                    self.pos = self.len;
                    return Some(Err(anyhow!(
                        "Unexpected end of input (expected an even number of bytes)"
                    )));
                }
                return None;
            }
            // Carry the odd trailing byte, if any, into the next refill.
            let leftover = self.len - self.pos;
            self.buf.copy_within(self.pos..self.len, 0);
            self.len = leftover;
            self.pos = 0;
            loop {
                match self.reader.read(&mut self.buf[self.len..]) {
                    Ok(0) => {
                        self.eof = true;
                        if self.len == 0 {
                            return None;
                        }
                        if !self.len.is_multiple_of(2) {
                            self.len = 0;
                            return Some(Err(anyhow!(
                                "Unexpected end of input (expected an even number of bytes)"
                            )));
                        }
                        break;
                    }
                    Ok(n) => {
                        self.len += n;
                        if self.len >= 2 {
                            break;
                        }
                    }
                    Err(e) if e.kind() == std::io::ErrorKind::Interrupted => continue,
                    Err(e) => return Some(Err(e.into())),
                }
            }
        }
        let sample = i16::from_le_bytes([self.buf[self.pos], self.buf[self.pos + 1]]) as f32;
        self.pos += 2;
        Some(Ok(sample))
    }
}

trait FrameWriter {
    fn write_frame(&mut self, buf: &[f32]) -> Result<(), Error>;
    fn finalize(&mut self) -> Result<(), Error>;
}

struct RawFrameWriter<W: Write> {
    writer: W,
    buf: Vec<u8>,
}

struct WavFrameWriter<W: Write + Seek> {
    writer: WavWriter<W>,
}

impl<W: Write> FrameWriter for RawFrameWriter<W> {
    fn write_frame(&mut self, buf: &[f32]) -> Result<(), Error> {
        self.buf.resize(buf.len() * 2, 0);
        for (dst, src) in self.buf.chunks_mut(2).zip(buf) {
            let bytes =
                (src.max(i16::MIN as f32).min(i16::MAX as f32).round() as i16).to_le_bytes();
            dst[0] = bytes[0];
            dst[1] = bytes[1];
        }
        self.writer.write_all(&self.buf[..]).map_err(|e| e.into())
    }

    fn finalize(&mut self) -> Result<(), Error> {
        self.writer.flush()?;
        Ok(())
    }
}

impl<W: Write + Seek> FrameWriter for WavFrameWriter<W> {
    fn write_frame(&mut self, buf: &[f32]) -> Result<(), Error> {
        let mut w = self.writer.get_i16_writer(buf.len() as u32);
        for &x in buf {
            w.write_sample(x.max(i16::MIN as f32).min(i16::MAX as f32).round() as i16);
        }
        w.flush().map_err(|e| e.into())
    }

    fn finalize(&mut self) -> Result<(), Error> {
        self.writer.flush().map_err(|e| e.into())
    }
}

fn raw_samples<R: Read + 'static>(r: R, channels: usize, sample_rate: f64) -> Box<dyn FrameSource> {
    Box::new(SampleReader::new(
        RawSampleIter::new(r),
        channels,
        sample_rate,
    ))
}

fn is_wav_path(name: &str) -> bool {
    Path::new(name)
        .extension()
        .is_some_and(|ext| ext.eq_ignore_ascii_case("wav"))
}

/// Reject output paths that alias the input before the output is created and
/// truncates it: canonical equality covers symlinks, device and inode numbers
/// cover hard links.
fn aliases_input(in_name: &str, in_meta: &std::fs::Metadata, out_name: &str) -> bool {
    let Ok(out_meta) = std::fs::metadata(out_name) else {
        // A missing output cannot alias anything yet.
        return false;
    };
    #[cfg(unix)]
    {
        use std::os::unix::fs::MetadataExt;
        if in_meta.dev() == out_meta.dev() && in_meta.ino() == out_meta.ino() {
            return true;
        }
    }
    match (
        std::fs::canonicalize(in_name).ok(),
        std::fs::canonicalize(out_name).ok(),
    ) {
        (Some(in_canonical), Some(out_canonical)) => in_canonical == out_canonical,
        _ => false,
    }
}

fn wav_samples<R: Read + 'static>(wav: WavReader<R>) -> Box<dyn FrameSource> {
    let sample_rate = wav.spec().sample_rate as f64;
    let channels = wav.spec().channels as usize;
    match wav.spec().sample_format {
        SampleFormat::Int => {
            let bits_per_sample = wav.spec().bits_per_sample;
            assert!(bits_per_sample <= 32);

            let iter = wav.into_samples::<i32>().map(move |s| {
                s.map(|s| {
                    if bits_per_sample < 16 {
                        (s << (16 - bits_per_sample)) as f32
                    } else {
                        (s >> (bits_per_sample - 16)) as f32
                    }
                })
                .map_err(|e| e.into())
            });
            Box::new(SampleReader::new(iter, channels, sample_rate))
        }
        SampleFormat::Float => {
            let iter = wav
                .into_samples::<f32>()
                .map(|s| s.map(|s| s * 32767.0).map_err(|e| e.into()));
            Box::new(SampleReader::new(iter, channels, sample_rate))
        }
    }
}

fn parse_positive<T: std::str::FromStr + PartialOrd + Default>(s: &str) -> Result<(), String> {
    match s.parse::<T>() {
        Ok(v) if v > T::default() => Ok(()),
        Ok(_) => Err("must be greater than zero".to_string()),
        Err(_) => Err("not a number".to_string()),
    }
}

#[cfg(all(feature = "fastenhancer", not(target_arch = "wasm32")))]
fn fastenhance(
    mut model: nnnoiseless::FastEnhancer,
    source: &mut dyn FrameSource,
    writer: &mut dyn FrameWriter,
) -> Result<(), Error> {
    let mut input = [0.0; 2048];
    let mut output = Vec::with_capacity(input.len() + model.preset().delay_samples());
    loop {
        let n = source.read_frame(&mut input)?;
        if n == 0 {
            model.finish(&mut output)?;
        } else {
            for sample in &mut input[..n] {
                *sample /= 32768.0;
            }
            model.process(&input[..n], &mut output)?;
        }
        for value in &mut output {
            *value *= 32768.0;
        }
        if !output.is_empty() {
            writer.write_frame(&output)?;
            output.clear();
        }
        if n == 0 {
            return writer.finalize();
        }
    }
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let command = Command::new("nnnoiseless")
        .version(crate_version!())
        .about("Remove noise from audio files")
        .arg(arg!(<INPUT> "input audio file"))
        .arg(arg!(<OUTPUT> "output audio file"))
        .arg(arg!(--"wav-in" "the input is a wav file (default is to detect wav files by their filename"))
        .arg(arg!(--"wav-out" "the output is a wav file (default is to detect wav files by their filename)"))
        .arg(arg!(--"sample-rate" <RATE> "for raw input, the sample rate of the input (defaults to 48kHz)").required(false)
                .validator(parse_positive::<f64>))
        .arg(arg!(--channels <CHANNELS> "for raw input, the number of channels (defaults to 1)")
                .required(false)
                .validator(parse_positive::<u16>))
        .arg(arg!(--model <PATH> "path to a custom model file").required(false))
        .arg(arg!(--preset <NAME> "use an optional RNNoise model (default: original)")
                .required(false)
                .possible_values(["fast", "balanced", "best"])
                .conflicts_with("model"))
        .arg(arg!(--"max-attenuation" <DB> "limit suppression to this many dB, leaving a noise floor (default: unlimited)")
                .required(false)
                .validator(|s| s.parse::<f32>().map(|_| ())))
        .arg(arg!(--"vad-threshold" <PROB> "attenuate frames whose speech probability is below this (0..1, default 0)")
                .required(false)
                .validator(|s| s.parse::<f32>().map(|_| ())))
        .arg(arg!(--"phase-compensation" "compensate high-pass phase during synthesis (experimental)"))
        .arg(arg!(--lookahead <FRAMES> "look this many 10ms frames ahead to protect speech onsets (default 0)")
                .required(false)
                .validator(|s| s.parse::<usize>().map(|_| ())))
        .arg(arg!(--"pitch-interval" <N> "run the pitch search every N frames; faster, slightly lower quality (default 1)")
                .required(false)
                .validator(parse_positive::<usize>))
        .arg(arg!(--"link-channels" <MODE> "how to combine gains across channels: independent, max, mean (default: max)")
                .required(false)
                .possible_values(["independent", "max", "mean"]));
    #[cfg(all(feature = "fastenhancer", not(target_arch = "wasm32")))]
    let command = command
        .arg(
            arg!(--fastenhancer <PRESET> "use a FastEnhancer Students ONNX preset (mono only)")
                .required(false)
                .possible_values(nnnoiseless::FastEnhancerPreset::ALL.map(|preset| preset.name()))
                .requires("fastenhancer-model")
                .conflicts_with_all(&[
                    "model",
                    "preset",
                    "max-attenuation",
                    "vad-threshold",
                    "phase-compensation",
                    "lookahead",
                    "pitch-interval",
                    "link-channels",
                ]),
        )
        .arg(
            arg!(--"fastenhancer-model" <ONNX> "path to the verified ONNX file for this preset")
                .required(false)
                .requires("fastenhancer"),
        );
    let matches = command.get_matches();

    let in_name = matches.value_of("INPUT").unwrap();
    let out_name = matches.value_of("OUTPUT").unwrap();
    let in_file = BufReader::new(
        File::open(in_name)
            .with_context(|| format!("Failed to open input file \"{}\"", in_name))?,
    );
    let in_wav = matches.is_present("wav-in") || is_wav_path(in_name);
    let out_wav = matches.is_present("wav-out") || is_wav_path(out_name);

    let (mut samples, channels) = if in_wav {
        let wav_reader = WavReader::new(in_file)?;
        if wav_reader.spec().channels == 0 || wav_reader.spec().sample_rate == 0 {
            return Err(anyhow!(
                "input WAV must have at least one channel and a non-zero sample rate"
            )
            .into());
        }
        let channels = wav_reader.spec().channels;
        (wav_samples(wav_reader), channels)
    } else {
        let sample_rate: f64 = matches.value_of_t("sample-rate").unwrap_or(48_000.0);
        let channels = matches.value_of_t("channels").unwrap_or(1);
        if !sample_rate.is_finite() || sample_rate <= 0.0 {
            return Err(anyhow!("sample rate must be a finite positive number").into());
        }
        if channels == 0 {
            return Err(anyhow!("channels must be greater than zero").into());
        }
        (
            raw_samples(in_file, channels as usize, sample_rate),
            channels,
        )
    };

    #[cfg(all(feature = "fastenhancer", not(target_arch = "wasm32")))]
    let fastenhancer = if let Some(name) = matches.value_of("fastenhancer") {
        if channels != 1 {
            return Err(anyhow!("FastEnhancer requires mono input").into());
        }
        let model_path = matches
            .value_of("fastenhancer-model")
            .expect("required by clap");
        Some(nnnoiseless::FastEnhancer::from_path(
            name.parse()?,
            model_path,
        )?)
    } else {
        None
    };

    let model = if let Some(model_path) = matches.value_of("model") {
        let data = std::fs::read(model_path).context("Failed to open model file")?;
        RnnModel::from_bytes(&data).context("Failed to parse model file")?
    } else if let Some(preset) = matches.value_of("preset") {
        let bytes: &[u8] = match preset {
            "fast" => include_bytes!("../training/variant-small.rnn"),
            "balanced" => include_bytes!("../training/candidate-balanced.rnn"),
            "best" => include_bytes!("../training/variant-large.rnn"),
            _ => unreachable!("validated by clap"),
        };
        RnnModel::from_static_bytes(bytes).context("Failed to parse preset")?
    } else {
        RnnModel::default()
    };

    let mut params =
        DenoiseParams::default().phase_compensation(matches.is_present("phase-compensation"));
    if let Some(db) = matches.value_of("max-attenuation") {
        params = params.max_attenuation_db(db.parse()?);
    }
    if let Some(p) = matches.value_of("vad-threshold") {
        params = params.vad_threshold(p.parse()?);
    }
    if let Some(f) = matches.value_of("lookahead") {
        params = params.lookahead(f.parse()?);
    }
    if let Some(n) = matches.value_of("pitch-interval") {
        params = params.pitch_interval(n.parse()?);
    }

    // Everything fallible is validated above. Only now may the output be
    // created, and only after proving it is not the input itself: creating it
    // truncates the file before a single sample is read.
    let in_meta = std::fs::metadata(in_name)
        .with_context(|| format!("Failed to inspect input file \"{}\"", in_name))?;
    if aliases_input(in_name, &in_meta, out_name) {
        return Err(anyhow!(
            "output \"{}\" is the same file as the input; refusing to truncate it",
            out_name
        )
        .into());
    }

    let out_file = BufWriter::new(
        File::create(out_name)
            .with_context(|| format!("Failed to open output file \"{}\"", out_name))?,
    );
    let mut frame_writer: Box<dyn FrameWriter> = if out_wav {
        let spec = WavSpec {
            channels,
            sample_rate: 48_000,
            bits_per_sample: 16,
            sample_format: SampleFormat::Int,
        };
        let writer = WavWriter::new(out_file, spec)?;
        Box::new(WavFrameWriter { writer })
    } else {
        Box::new(RawFrameWriter {
            writer: out_file,
            buf: Vec::new(),
        })
    };

    #[cfg(all(feature = "fastenhancer", not(target_arch = "wasm32")))]
    if let Some(model) = fastenhancer {
        return Ok(fastenhance(model, samples.as_mut(), frame_writer.as_mut())?);
    }

    let link = match matches.value_of("link-channels").unwrap_or("max") {
        "independent" => ChannelLink::Independent,
        "mean" => ChannelLink::Mean,
        _ => ChannelLink::Max,
    };

    let channels = channels as usize;
    let mut denoiser = MultiDenoiser::with_model(channels, link, &model, params);
    let latency = denoiser.latency_frames();

    let mut interleaved = vec![0.0; FRAME_SIZE * channels];
    let mut out_buf = vec![0.0; FRAME_SIZE * channels];
    // Mono uses the interleaved buffers directly. For multiple channels the
    // planar output views can be reused for the entire stream.
    let planar_channels = if channels == 1 { 0 } else { channels };
    let mut planar_in = vec![[0.0; FRAME_SIZE]; planar_channels];
    let mut planar_out = vec![[0.0; FRAME_SIZE]; planar_channels];
    let mut outputs: Vec<_> = planar_out.iter_mut().map(|frame| &mut frame[..]).collect();

    // Frames still inside the denoiser's delay line when the input runs out.
    let mut pending = latency;
    let mut emitted = 0usize;

    loop {
        let read = samples.read_frame(&mut interleaved)?;
        if read == 0 {
            if pending == 0 {
                break;
            }
            // Push silence through so the tail of the signal comes back out.
            pending -= 1;
            interleaved.fill(0.0);
        } else if read < interleaved.len() {
            interleaved[read..].fill(0.0);
        }

        if channels == 1 {
            denoiser.process_frame(&mut [&mut out_buf], &[&interleaved]);
        } else {
            // Input views must expire before the next deinterleave. Keep the
            // common layouts (through 7.1) on the stack.
            let mut local = [&[][..]; 8];
            let mut extra;
            let inputs = if channels <= local.len() {
                &mut local[..channels]
            } else {
                extra = vec![&[][..]; channels];
                &mut extra[..]
            };
            for (ch, buf) in planar_in.iter_mut().enumerate() {
                for (slot, frame) in buf.iter_mut().zip(interleaved.chunks_exact(channels)) {
                    *slot = frame[ch];
                }
                inputs[ch] = buf;
            }
            denoiser.process_frame(&mut outputs, inputs);
        }

        // Drop the leading frames that are still the denoiser warming up, so the output lines
        // up with the input.
        emitted += 1;
        if emitted > latency {
            if channels > 1 {
                for (i, frame) in out_buf.chunks_exact_mut(channels).enumerate() {
                    for (sample, buf) in frame.iter_mut().zip(&outputs) {
                        *sample = buf[i];
                    }
                }
            }
            frame_writer.write_frame(&out_buf[..])?;
        }
    }
    frame_writer.finalize()?;

    Ok(())
}
