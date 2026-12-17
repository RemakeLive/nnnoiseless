#![cfg(all(feature = "fastenhancer", not(target_arch = "wasm32")))]

use nnnoiseless::{FastEnhancer, FastEnhancerPreset, Stream};
use std::{fs, path::PathBuf};

fn floats(path: PathBuf) -> Vec<f32> {
    let bytes = fs::read(path).unwrap();
    assert!(bytes.len().is_multiple_of(4));
    bytes
        .as_chunks::<4>()
        .0
        .iter()
        .map(|&chunk| f32::from_le_bytes(chunk))
        .collect()
}

fn render(state: &mut FastEnhancer, samples: &[f32], chunk: usize) -> Vec<f32> {
    let mut out = Vec::new();
    for part in samples.chunks(chunk) {
        state.process(part, &mut out).unwrap();
    }
    state.finish(&mut out).unwrap();
    assert_eq!(out.len(), samples.len());
    state.finish(&mut out).unwrap();
    assert_eq!(
        out.len(),
        samples.len(),
        "finish must not append audio twice"
    );
    out
}

#[test]
fn preset_names_and_latency() {
    for preset in FastEnhancerPreset::ALL {
        assert_eq!(preset.name().parse::<FastEnhancerPreset>().unwrap(), preset);
        assert_eq!(preset.sha256().len(), 64);
        assert_eq!(preset.hop_size() + preset.delay_samples(), 1024);
    }
    assert!("none".parse::<FastEnhancerPreset>().is_err());
}

#[test]
fn stream_trait_exposes_the_same_contract() {
    let path = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("Cargo.toml");
    if let Ok(mut stream) = FastEnhancer::from_path(FastEnhancerPreset::I10, &path) {
        let _: &mut dyn Stream<Error = nnnoiseless::FastEnhancerError> = &mut stream;
    }
    let error = FastEnhancer::from_path(FastEnhancerPreset::I10, path)
        .err()
        .expect("not the pinned ONNX graph");
    assert!(error.to_string().contains("SHA-256 mismatch"));
}

#[test]
fn duo_presets_are_registered() {
    for (name, hop, delay) in [("i10", 320, 704), ("rb50", 320, 704), ("rc05", 320, 704)] {
        let preset: FastEnhancerPreset = name.parse().unwrap();
        assert_eq!(preset.hop_size(), hop);
        assert_eq!(preset.delay_samples(), delay);
    }
    assert_eq!(FastEnhancerPreset::ALL.len(), 12);
}

#[test]
fn rejects_wrong_model_before_runtime_initialization() {
    let path = PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("Cargo.toml");
    let error = FastEnhancer::from_path(FastEnhancerPreset::Mix90, path)
        .err()
        .expect("not the pinned ONNX graph");
    assert!(error.to_string().contains("SHA-256 mismatch"));
}

#[test]
#[ignore = "requires pinned ONNX weights and ORT, see docs/fastenhancer.md"]
fn real_presets_match_reference_and_preserve_stream_contract() {
    let models = PathBuf::from(std::env::var_os("FASTENHANCER_MODELS").unwrap());
    let fixtures = PathBuf::from(std::env::var_os("FASTENHANCER_FIXTURES").unwrap());
    let samples = floats(fixtures.join("input.f32"));
    for preset in FastEnhancerPreset::ALL {
        let name = preset.name();
        let mut stream =
            FastEnhancer::from_path(preset, models.join(format!("{name}.onnx"))).unwrap();
        let hop = preset.hop_size();
        let mut prefix = Vec::new();
        stream
            .process(&samples[..hop * 8 + 17], &mut prefix)
            .unwrap();
        assert!(!prefix.is_empty());
        // Another instance running between chunks must have independent caches.
        let mut other =
            FastEnhancer::from_path(preset, models.join(format!("{name}.onnx"))).unwrap();
        let silent = render(&mut other, &vec![0.0; 4 * hop + 1], hop - 1);
        assert!(silent.iter().all(|&x| x == 0.0), "{name}: silence");
        let mut interleaved = prefix.clone();
        stream
            .process(&samples[hop * 8 + 17..], &mut interleaved)
            .unwrap();
        stream.finish(&mut interleaved).unwrap();
        stream.reset();
        let actual = render(&mut stream, &samples, 113);
        assert_eq!(actual, interleaved, "{name}: independent streams");
        assert_eq!(prefix, actual[..prefix.len()], "{name}: causality/chunking");
        assert!(stream.process(&[0.0], &mut Vec::new()).is_err());

        let expected = floats(fixtures.join(format!("{name}.f32")));
        assert_eq!(actual.len(), expected.len());
        let mut peak = 0.0_f32;
        let mut power = 0.0_f64;
        for (&a, &b) in actual.iter().zip(&expected) {
            let e = (a - b).abs();
            peak = peak.max(e);
            power += f64::from(e).powi(2);
        }
        let rms = (power / actual.len() as f64).sqrt();
        assert!(peak < 1e-5 && rms < 1e-5, "{name}: peak={peak} rms={rms}");

        stream.reset();
        assert_eq!(actual, render(&mut stream, &samples, hop), "{name}: reset");
        stream.reset();
        assert!(stream.process(&[f32::NAN], &mut Vec::new()).is_err());
        let short = render(&mut stream, &samples[..17], 3);
        let expected_short = floats(fixtures.join(format!("{name}-short.f32")));
        assert_eq!(short.len(), expected_short.len());
        assert!(short
            .iter()
            .zip(expected_short)
            .all(|(a, b)| (a - b).abs() < 1e-5));
        stream.reset();
        assert!(render(&mut stream, &[], 1).is_empty());
        stream.reset();
        let silent = render(&mut stream, &vec![0.0; 4 * hop + 1], hop);
        assert!(silent.iter().all(|&x| x == 0.0), "{name}: silence");

        // A bounded synthetic speech/noise fixture, not a universal clipping guarantee.
        assert!(
            actual.iter().all(|x| x.abs() < 1.0),
            "{name}: clipped on the fixture"
        );

        stream.reset();
        let mut out = Vec::with_capacity(hop);
        for _ in 0..16 {
            stream.process(&samples[..hop], &mut out).unwrap();
            out.clear();
        }
        let mut elapsed = Vec::with_capacity(144);
        for _ in 0..144 {
            let start = std::time::Instant::now();
            stream.process(&samples[..hop], &mut out).unwrap();
            elapsed.push(start.elapsed().as_secs_f64() * 1e3);
            out.clear();
        }
        elapsed.sort_by(f64::total_cmp);
        println!(
            "{name}: parity peak={peak:.3e} rms={rms:.3e}; median={:.3} ms, p95={:.3} ms, {:.2}x real time ({}-sample hop)",
            elapsed[elapsed.len() / 2], elapsed[136], hop as f64 / 48.0 / elapsed[elapsed.len() / 2], hop
        );
    }
}

#[cfg(feature = "bin")]
#[test]
#[ignore = "requires pinned ONNX weights and ORT, see docs/fastenhancer.md"]
fn cli_matches_reference_and_keeps_default() {
    use std::process::Command;

    let models = PathBuf::from(std::env::var_os("FASTENHANCER_MODELS").unwrap());
    let fixtures = PathBuf::from(std::env::var_os("FASTENHANCER_FIXTURES").unwrap());
    let bin = env!("CARGO_BIN_EXE_nnnoiseless");
    let input = fixtures.join("cli-input.wav");
    let spec = hound::WavSpec {
        channels: 1,
        sample_rate: 48_000,
        bits_per_sample: 32,
        sample_format: hound::SampleFormat::Float,
    };
    let mut wav = hound::WavWriter::create(&input, spec).unwrap();
    for sample in floats(fixtures.join("input.f32")) {
        // The binary's existing float WAV reader scales by 32767 before
        // FastEnhancer normalizes back by 32768.
        wav.write_sample(sample * (32768.0 / 32767.0)).unwrap();
    }
    wav.finalize().unwrap();
    for preset in FastEnhancerPreset::ALL {
        let name = preset.name();
        let output = fixtures.join(format!("cli-{name}.wav"));
        let run = Command::new(bin)
            .args(["--fastenhancer", name, "--fastenhancer-model"])
            .arg(models.join(format!("{name}.onnx")))
            .arg(&input)
            .arg(&output)
            .output()
            .unwrap();
        assert!(
            run.status.success(),
            "{}",
            String::from_utf8_lossy(&run.stderr)
        );
        let reader = hound::WavReader::open(output).unwrap();
        assert_eq!(reader.spec().sample_rate, 48_000);
        assert_eq!(reader.spec().channels, 1);
        let actual: Vec<i16> = reader.into_samples().collect::<Result<_, _>>().unwrap();
        let expected = floats(fixtures.join(format!("{name}.f32")));
        assert_eq!(actual.len(), expected.len());
        assert!(actual
            .iter()
            .zip(expected)
            .all(|(&a, b)| { (i32::from(a) - (b * 32768.0).round() as i32).abs() <= 1 }));
    }

    let bad_output = fixtures.join("cli-bad-model.wav");
    let mut bytes = fs::read(models.join("tono9.onnx")).unwrap();
    bytes[0] ^= 1;
    let corrupted = fixtures.join("corrupted.onnx");
    fs::write(&corrupted, bytes).unwrap();
    let error = FastEnhancer::from_path(FastEnhancerPreset::Tono9, corrupted)
        .err()
        .expect("reject a one-bit change");
    assert!(error.to_string().contains("SHA-256 mismatch"));

    let result = Command::new(bin)
        .args(["--fastenhancer", "mix90", "--fastenhancer-model"])
        .arg(models.join("sala75.onnx"))
        .arg(&input)
        .arg(&bad_output)
        .output()
        .unwrap();
    assert!(!result.status.success());
    assert!(String::from_utf8_lossy(&result.stderr).contains("SHA-256 mismatch"));
    assert!(!bad_output.exists());

    let result = Command::new(bin)
        .args(["--fastenhancer", "mix90"])
        .arg(&input)
        .arg(&bad_output)
        .output()
        .unwrap();
    assert!(!result.status.success());
    assert!(String::from_utf8_lossy(&result.stderr).contains("--fastenhancer-model"));

    let result = Command::new(bin)
        .args(["--fastenhancer", "mix90", "--fastenhancer-model"])
        .arg(models.join("mix90.onnx"))
        .arg("--phase-compensation")
        .arg(&input)
        .arg(&bad_output)
        .output()
        .unwrap();
    assert!(!result.status.success());
    assert!(String::from_utf8_lossy(&result.stderr).contains("phase-compensation"));
    assert!(!bad_output.exists());

    let result = Command::new(bin)
        .env_remove("ORT_DYLIB_PATH")
        .arg(&input)
        .arg(fixtures.join("cli-default.wav"))
        .output()
        .unwrap();
    assert!(
        result.status.success(),
        "{}",
        String::from_utf8_lossy(&result.stderr)
    );
}
