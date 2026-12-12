use std::{hint::black_box, time::Duration};

use criterion::{criterion_group, criterion_main, Criterion, Throughput};
use nnnoiseless::{DenoiseFeatures, DenoiseState, FRAME_SIZE};

fn frames(c: &mut Criterion) {
    // cli.py writes a canonical 44-byte WAV header followed by 60 s of mono PCM.
    let wav = std::fs::read("../../target/input.wav").expect("run python benches/cli.py first");
    let input: Vec<_> = wav[44..]
        .chunks_exact(2)
        .map(|s| i16::from_le_bytes([s[0], s[1]]) as f32)
        .collect();
    assert_eq!(input.len(), 60 * 48000);

    let mut group = c.benchmark_group("mono");
    group.sample_size(50);
    group.warm_up_time(Duration::from_secs(1));
    group.measurement_time(Duration::from_secs(4));
    group.throughput(Throughput::Elements(1));
    group.bench_function("process_frame", |b| {
        let mut state = DenoiseState::new();
        let mut out = [0.0; FRAME_SIZE];
        let mut frames = input.chunks_exact(FRAME_SIZE).cycle();
        b.iter(|| {
            let vad = state.process_frame(&mut out, black_box(frames.next().unwrap()));
            black_box(&out);
            vad
        });
    });
    group.bench_function("features", |b| {
        let mut state = DenoiseFeatures::new();
        let mut frames = input.chunks_exact(FRAME_SIZE).cycle();
        b.iter(|| {
            state.shift_and_filter_input(black_box(frames.next().unwrap()));
            let silent = state.compute_frame_features();
            black_box(state.features());
            silent
        });
    });
    group.finish();
}

criterion_group!(benches, frames);
criterion_main!(benches);
