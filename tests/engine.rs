#![cfg(all(feature = "engine", not(target_arch = "wasm32")))]

use nnnoiseless::engine::{Engine, FrameEngine, DELAY_SAMPLES, HOP};
use std::{
    alloc::{GlobalAlloc, Layout, System},
    cell::Cell,
    fs,
    io::{self, Read},
    path::PathBuf,
};

fn model() -> PathBuf {
    PathBuf::from(std::env::var_os("FASTENHANCER_MODELS").expect("set FASTENHANCER_MODELS"))
        .join("large.onnx")
}

fn fixture(name: &str) -> PathBuf {
    PathBuf::from(std::env::var_os("ENGINE_FIXTURES").expect("set ENGINE_FIXTURES")).join(name)
}

// Legacy NumPy RandomState: MT19937, 53-bit uniforms and Marsaglia polar
// pairs, returning the second variate first. Cast *after* scaling by 0.1.
struct Noise {
    mt: [u32; 624],
    pos: usize,
    spare: Option<f64>,
}

impl Noise {
    fn new(seed: u32) -> Self {
        let mut mt = [0; 624];
        mt[0] = seed;
        for i in 1..624 {
            let x = mt[i - 1];
            mt[i] = 1812433253u32
                .wrapping_mul(x ^ (x >> 30))
                .wrapping_add(i as u32);
        }
        Self {
            mt,
            pos: 624,
            spare: None,
        }
    }
    fn next_u32(&mut self) -> u32 {
        if self.pos == 624 {
            for i in 0..624 {
                let y = (self.mt[i] & 0x80000000) | (self.mt[(i + 1) % 624] & 0x7fffffff);
                self.mt[i] =
                    self.mt[(i + 397) % 624] ^ (y >> 1) ^ if y & 1 != 0 { 0x9908b0df } else { 0 };
            }
            self.pos = 0;
        }
        let mut v = self.mt[self.pos];
        self.pos += 1;
        v ^= v >> 11;
        v ^= (v << 7) & 0x9d2c5680;
        v ^= (v << 15) & 0xefc60000;
        v ^ (v >> 18)
    }
    fn uniform(&mut self) -> f64 {
        let a = self.next_u32() >> 5;
        let b = self.next_u32() >> 6;
        (f64::from(a) * 67108864. + f64::from(b)) / 9007199254740992.
    }
    fn sample(&mut self) -> f32 {
        if let Some(x) = self.spare.take() {
            return (0.1 * x) as f32;
        }
        loop {
            let x = 2. * self.uniform() - 1.;
            let y = 2. * self.uniform() - 1.;
            let s = x * x + y * y;
            if s > 0. && s < 1. {
                let factor = (-2. * s.ln() / s).sqrt();
                self.spare = Some(x * factor);
                return (0.1 * (y * factor)) as f32;
            }
        }
    }
}

fn word(data: &mut &[u8]) -> io::Result<[u8; 4]> {
    let mut bytes = [0; 4];
    data.read_exact(&mut bytes)?;
    Ok(bytes)
}

fn compare(
    name: &str,
    actual: &[f32],
    data: &mut &[u8],
) -> Result<f64, Box<dyn std::error::Error>> {
    let (mut abs, mut rel, mut worst) = (0f64, 0f64, 0);
    for (i, &a) in actual.iter().enumerate() {
        let reference = f32::from_le_bytes(word(data)?);
        if !a.is_finite() || !reference.is_finite() {
            return Err(format!("non-finite {name}[{i}]").into());
        }
        let diff = (f64::from(a) - f64::from(reference)).abs();
        if diff > abs {
            abs = diff;
            worst = i
        }
        if diff > 0. {
            rel = rel.max(diff / f64::from(reference).abs())
        }
    }
    println!("{name:12} max_abs={abs:.8e}  max_rel={rel:.8e}  abs_index={worst}");
    Ok(abs)
}

#[test]
#[ignore = "requires large.onnx and reference.bin, see docs/engine.md"]
fn matches_ort_reference_and_all_final_caches() -> Result<(), Box<dyn std::error::Error>> {
    let bytes = fs::read(fixture("reference.bin"))?;
    let mut data = &bytes[..];
    let frames = u32::from_le_bytes(word(&mut data)?) as usize;
    if frames != 333 {
        return Err("bad frame count".into());
    }
    let mut rng = Noise::new(42);
    let mut input = vec![0.; frames * HOP];
    for (i, sample) in input.iter_mut().enumerate() {
        *sample = rng.sample();
        if sample.to_le_bytes() != word(&mut data)? {
            return Err(format!("seeded input mismatch at sample {i}").into());
        }
    }
    println!(
        "{frames} frames, {} input samples bit-identical (seed 42)",
        input.len()
    );
    let mut engine = FrameEngine::from_path(model())?;
    let mut output = vec![0.; input.len()];
    for (x, y) in input
        .as_chunks::<HOP>()
        .0
        .iter()
        .zip(output.as_chunks_mut::<HOP>().0)
    {
        engine.process_frame(x, y);
    }
    let max = compare("wav_out", &output, &mut data)?;
    for (i, state) in engine.state.caches().iter().enumerate() {
        if u32::from_le_bytes(word(&mut data)?) as usize != state.len() {
            return Err(format!("bad cache {i} length").into());
        }
        let peak = compare(&format!("cache_out_{i}"), state, &mut data)?;
        assert!(peak < 1e-4, "cache {i} max_abs={peak}");
    }
    if !data.is_empty() {
        return Err("trailing reference data".into());
    }
    if max >= 1e-4 {
        return Err("wav_out max_abs >= 1e-4".into());
    }
    Ok(())
}

#[test]
#[ignore = "requires large.onnx and p257_001.f32, see docs/engine.md"]
fn streaming_matches_delayed_frames_and_preserves_duration() {
    let bytes = fs::read(fixture("p257_001.f32")).unwrap();
    let (samples, remainder) = bytes.as_chunks::<4>();
    assert!(remainder.is_empty());
    let mut input: Vec<_> = samples.iter().copied().map(f32::from_le_bytes).collect();
    let len = input.len();
    assert_eq!(len, 106_539);
    let mut stream = Engine::from_path(model()).unwrap();
    let mut output = vec![42.];
    assert!(stream.process(&[f32::NAN], &mut output).is_err());
    for chunk in input.chunks(113) {
        stream.process(chunk, &mut output).unwrap();
    }
    assert_eq!(output.len(), 1 + len / HOP * HOP - DELAY_SAMPLES);
    stream.finish(&mut output).unwrap();
    stream.finish(&mut output).unwrap();
    assert_eq!(output.len(), len + 1);
    assert_eq!(output[0], 42.);
    assert!(stream.process(&[], &mut output).is_err());

    // Compare against independent manual padding and trimming of the raw hops.
    input.resize((len + DELAY_SAMPLES).next_multiple_of(HOP), 0.);
    let mut raw = FrameEngine::from_path(model()).unwrap();
    let mut delayed = vec![0.; input.len()];
    for (x, y) in input
        .as_chunks::<HOP>()
        .0
        .iter()
        .zip(delayed.as_chunks_mut::<HOP>().0)
    {
        raw.process_frame(x, y);
    }
    assert_eq!(output[1..], delayed[DELAY_SAMPLES..DELAY_SAMPLES + len]);
    assert!(output[1..].iter().any(|&v| v != 0.));

    for n in [0, 1, HOP, 3 * HOP, 4 * HOP + 1] {
        stream.reset();
        let mut silence = Vec::new();
        stream.process(&vec![0.; n], &mut silence).unwrap();
        assert_eq!(silence.len(), (n / HOP * HOP).saturating_sub(DELAY_SAMPLES));
        stream.finish(&mut silence).unwrap();
        assert_eq!(silence, vec![0.; n]);
    }
    println!("p257_001: {len} aligned samples match raw hops after trimming {DELAY_SAMPLES}");
}

struct Counted;
thread_local! {
    static ALLOCATIONS: Cell<usize> = const {Cell::new(0)};
}

#[global_allocator]
static ALLOCATOR: Counted = Counted;

// SAFETY: forward the caller's pointer and layout unchanged to System.
// Constant-initialized TLS avoids counting allocations in the test harness.
unsafe impl GlobalAlloc for Counted {
    unsafe fn alloc(&self, layout: Layout) -> *mut u8 {
        ALLOCATIONS.with(|n| n.set(n.get() + 1));
        System.alloc(layout)
    }
    unsafe fn dealloc(&self, ptr: *mut u8, layout: Layout) {
        System.dealloc(ptr, layout)
    }
}

#[test]
#[ignore = "requires large.onnx, see docs/engine.md"]
fn explicit_state_is_sufficient_and_process_does_not_allocate() {
    let mut e = FrameEngine::from_path(model()).unwrap();
    let mut out = [0.; HOP];
    let mut input = [0.; HOP];
    input[8] = 0.8;
    let zero = [0.; HOP];
    let mut frames = [[0.; HOP]; 5];

    ALLOCATIONS.with(|n| n.set(0));
    for frame in &mut frames {
        e.process_frame(&input, frame);
    }
    assert_eq!(ALLOCATIONS.with(Cell::get), 0);
    assert!(frames.iter().flatten().all(|x| x.is_finite()));
    assert!(frames.iter().flatten().any(|&x| x != 0.));
    assert_eq!(&e.state.caches()[0][DELAY_SAMPLES - HOP..], &input);

    let saved = e.state.clone();
    e.process_frame(&zero, &mut out);
    let after = e.state.clone();
    e.process_frame(&input, &mut [0.; HOP]);
    e.state = saved;
    let mut replay = [0.; HOP];
    e.process_frame(&zero, &mut replay);
    assert_eq!(out, replay);
    assert_eq!(e.state.caches(), after.caches());

    e.state.reset();
    e.process_frame(&zero, &mut out);
    assert_eq!(out, zero);
    e.state.reset();
    e.process_frame(&input, &mut out);
    assert_eq!(out, frames[0]);
}

#[test]
#[ignore = "requires large.onnx, see docs/engine.md"]
fn stream_trait_matches_inherent_api_and_pin_is_enforced() {
    use nnnoiseless::Stream;
    let bytes = fs::read(model()).unwrap();
    assert!(Engine::from_bytes_verified(&bytes[..bytes.len() - 8]).is_err());
    let mut stream = Engine::from_bytes_verified(&bytes).unwrap();
    assert_eq!(Stream::sample_rate(&stream), 48_000);
    assert_eq!(Stream::latency_samples(&stream), DELAY_SAMPLES);
    let input = vec![0.01f32; 3 * HOP + 17];
    let mut via_trait = Vec::new();
    Stream::process(&mut stream, &input, &mut via_trait).unwrap();
    let mut direct = Engine::from_bytes_verified(&bytes).unwrap();
    let mut via_inherent = Vec::new();
    direct.process(&input, &mut via_inherent).unwrap();
    assert_eq!(via_trait, via_inherent);
    Stream::reset(&mut stream);
    let mut again = Vec::new();
    Stream::process(&mut stream, &input, &mut again).unwrap();
    assert_eq!(again, via_inherent);
}
