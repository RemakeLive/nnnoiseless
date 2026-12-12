//! Standalone RNN benchmark. Run from the repository root with MODEL CACHE.
mod cpu;
mod vulkan;
use cpu::*;
use rayon::prelude::*;
use rnn::{RnnModel, RnnState};
use std::{borrow::Cow, hint::black_box, time::Instant};
use vulkan::Gpu;

const LENGTH: usize = 2000;
const BLOCK: usize = 128;
const WARMUP: usize = 3;
const ROUNDS: usize = 15;

fn load_features(path: &str) -> Vec<f32> {
    let data = std::fs::read(path).unwrap();
    assert_eq!(data.len() % (LENGTH * 65 * 4), 0);
    let mut x = Vec::new();
    for row in data.as_chunks::<{ 65 * 4 }>().0 {
        for f in row[..42 * 4].as_chunks::<4>().0 {
            x.push(f32::from_le_bytes(*f));
        }
    }
    assert!(x.iter().all(|v| v.is_finite()));
    x
}

fn sequence(state: &mut RnnState, input: &[f32], output: &mut [f32]) {
    state.reset();
    for (x, y) in input
        .as_chunks::<42>()
        .0
        .iter()
        .zip(output.as_chunks_mut::<23>().0)
    {
        let (gains, vad) = y.split_at_mut(22);
        state.compute(gains, vad, x);
    }
}

fn check(label: &str, expected: &[f32], got: &[f32]) {
    assert_eq!(expected.len(), got.len());
    let mut max = 0.0_f64;
    let mut sum = 0.0;
    for (&a, &b) in expected.iter().zip(got) {
        assert!(a.is_finite() && b.is_finite());
        let err = (a as f64 - b as f64).abs();
        max = max.max(err);
        sum += err;
    }
    let mean = sum / got.len() as f64;
    println!(
        "# check={label} outputs={} max={max:.9e} mae={mean:.9e}",
        got.len()
    );
    assert!(max <= 1e-3 && mean <= 1e-5, "GPU accuracy failed");
}

fn validate(model: &RnnModel, gpu: &Gpu, x: &[f32]) {
    let streams = x.len() / (42 * LENGTH);
    let mut state = RnnState::new(Cow::Borrowed(model));
    let mut expected = vec![0.; streams * LENGTH * 23];
    for (input, output) in x
        .as_chunks::<{ 42 * LENGTH }>()
        .0
        .iter()
        .zip(expected.as_chunks_mut::<{ 23 * LENGTH }>().0)
    {
        sequence(&mut state, input, output);
    }
    let mut got = vec![f32::NAN; expected.len()];
    gpu.batch(streams, LENGTH).run(x, &mut got, true);
    check("full", &expected, &got);
}

fn bench(model: &RnnModel, gpu: &Gpu, x: &[f32], streams: usize, streaming: bool) {
    let mode = if streaming { "stream" } else { "offline" };
    let batch = gpu.batch(streams, if streaming { 1 } else { BLOCK });
    let mut states = vec![RnnState::new(Cow::Borrowed(model)); streams];
    let mut serial = vec![0.; streams * BLOCK * 23];
    let mut parallel = serial.clone();
    let mut result = vec![f32::NAN; serial.len()];
    let mut times = [[0u128; 3]; ROUNDS];
    let methods = if streams == 1 { 2 } else { 3 };
    for round in 0..WARMUP + ROUNDS {
        // Rotate the order to avoid always timing one method immediately after another.
        for i in 0..methods {
            let method = (round + i) % methods;
            let start = Instant::now();
            match method {
                0 => {
                    for ((s, input), out) in states
                        .iter_mut()
                        .zip(x.as_chunks::<{ 42 * BLOCK }>().0)
                        .zip(serial.as_chunks_mut::<{ 23 * BLOCK }>().0)
                    {
                        sequence(s, input, out);
                    }
                    black_box(&serial);
                }
                1 => {
                    if streaming {
                        assert_eq!(streams, 1);
                        for (t, (input, out)) in x
                            .as_chunks::<42>()
                            .0
                            .iter()
                            .zip(result.as_chunks_mut::<23>().0)
                            .enumerate()
                        {
                            batch.run(input, out, t == 0);
                        }
                    } else {
                        batch.run(x, &mut result, true);
                    }
                    black_box(&result);
                }
                _ => {
                    states
                        .par_iter_mut()
                        .zip(x.par_chunks_exact(42 * BLOCK))
                        .zip(parallel.par_chunks_exact_mut(23 * BLOCK))
                        .for_each(|((s, input), out)| sequence(s, input, out));
                    black_box(&parallel);
                }
            }
            let ns = start.elapsed().as_nanos();
            if round >= WARMUP {
                times[round - WARMUP][method] = ns;
            }
        }
        if round == 0 || round == WARMUP + ROUNDS - 1 {
            check(&format!("{mode}-{streams}-round{round}"), &serial, &result);
            if streams > 1 {
                assert_eq!(serial, parallel);
            }
        }
    }
    for (i, [cpu, gpu, par]) in times.iter().enumerate() {
        let par = if streams > 1 {
            par.to_string()
        } else {
            String::new()
        };
        println!("{mode},{streams},{BLOCK},{i},{cpu},{gpu},{par}");
    }
}

fn main() {
    let args: Vec<_> = std::env::args().collect();
    assert_eq!(
        args.len(),
        3,
        "usage: rnnoise-gpu-bench MODEL.rnn CACHE.f32"
    );
    let model = RnnModel::from_bytes(&std::fs::read(&args[1]).unwrap()).expect("invalid model");
    let x = load_features(&args[2]);
    let sequences = x.len() / (LENGTH * 42);
    assert!(
        sequences * (LENGTH / BLOCK) >= 128,
        "not enough disjoint segments"
    );
    let segments: Vec<f32> = (0..128)
        .flat_map(|i| {
            let start = (i % sequences * LENGTH + i / sequences * BLOCK) * 42;
            x[start..start + BLOCK * 42].iter().copied()
        })
        .collect();
    println!(
        "# model={} cache={} sequences={sequences} frames={LENGTH}",
        args[1], args[2]
    );
    println!(
        "# cpu={} workers={} warmup={WARMUP} rounds={ROUNDS}",
        common().kernels.isa,
        rayon::current_num_threads()
    );
    let gpu = Gpu::new(&model);
    validate(&model, &gpu, &x);
    println!("mode,streams,frames,round,cpu_ns,gpu_ns,parallel_ns");
    for b in [1, 8, 32, 128] {
        bench(&model, &gpu, &segments[..b * BLOCK * 42], b, false);
    }
    bench(&model, &gpu, &segments[..BLOCK * 42], 1, true);
}
