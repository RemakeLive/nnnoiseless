use std::{hint::black_box, process::Command, time::Duration};

use criterion::{criterion_group, criterion_main, Criterion, SamplingMode, Throughput};
use nnnoiseless::Resampler;

fn io(c: &mut Criterion) {
    let mut group = c.benchmark_group("io");
    group.warm_up_time(Duration::from_secs(1));
    group.measurement_time(Duration::from_secs(4));
    group.sample_size(30);
    group.throughput(Throughput::Elements(1));
    for rate in [16000, 44100] {
        let input: Vec<_> = (0..rate / 100).map(|i| (i as f32 * 0.05).sin()).collect();
        let mut resampler = Resampler::to_denoiser_rate(rate as f64, 1);
        let mut output = Vec::with_capacity(512);
        group.bench_function(format!("resample_{rate}"), |b| {
            b.iter(|| {
                output.clear();
                resampler.process(black_box(&input), &mut output);
                black_box(&output);
            });
        });
    }

    if let Some(exe) = std::env::var_os("NNNOISELESS_EXE") {
        group.sampling_mode(SamplingMode::Flat);
        group.sample_size(15);
        group.throughput(Throughput::Elements(6000));
        group.bench_function("cli", |b| {
            let mut cmd = Command::new(&exe);
            cmd.args(["../../target/input.wav", "../../target/criterion.wav"]);
            b.iter(|| assert!(cmd.status().unwrap().success()));
        });
    }
    group.finish();
}

criterion_group!(benches, io);
criterion_main!(benches);
