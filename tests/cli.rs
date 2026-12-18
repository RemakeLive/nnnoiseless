//! CLI file-safety regressions: output creation must never destroy input,
//! and WAV detection must treat extensions case-insensitively.
#![cfg(feature = "bin")]

use std::process::Command;

fn temp_dir() -> std::path::PathBuf {
    let dir = std::env::temp_dir().join(format!(
        "nnnoiseless-cli-test-{}-{}",
        std::process::id(),
        std::time::SystemTime::now()
            .duration_since(std::time::UNIX_EPOCH)
            .unwrap()
            .as_nanos()
    ));
    std::fs::create_dir_all(&dir).unwrap();
    dir
}

fn write_raw_input(path: &std::path::Path) -> Vec<u8> {
    // A few frames of 16-bit mono PCM, as the raw reader expects.
    let mut bytes = Vec::new();
    for i in 0..960i32 {
        bytes.extend_from_slice(&(i % 100).to_le_bytes()[..2]);
    }
    std::fs::write(path, &bytes).unwrap();
    bytes
}

#[test]
fn in_place_input_is_rejected_and_left_intact() {
    let dir = temp_dir();
    let input = dir.join("speech.raw");
    let original = write_raw_input(&input);

    let output = Command::new(env!("CARGO_BIN_EXE_nnnoiseless"))
        .arg(&input)
        .arg(&input)
        .output()
        .unwrap();

    assert!(
        !output.status.success(),
        "in-place invocation must fail, got success"
    );
    assert_eq!(
        std::fs::read(&input).unwrap(),
        original,
        "the input file must remain byte-identical"
    );
    let stderr = String::from_utf8_lossy(&output.stderr);
    assert!(
        stderr.contains("same file"),
        "error should name the aliasing, got: {stderr}"
    );
    std::fs::remove_dir_all(&dir).ok();
}

#[test]
fn hard_linked_input_is_rejected_and_left_intact() {
    let dir = temp_dir();
    let input = dir.join("original.raw");
    let original = write_raw_input(&input);
    let link = dir.join("hardlink.raw");
    std::fs::hard_link(&input, &link).unwrap();

    let output = Command::new(env!("CARGO_BIN_EXE_nnnoiseless"))
        .arg(&input)
        .arg(&link)
        .output()
        .unwrap();

    assert!(!output.status.success(), "hard-link output must fail");
    assert_eq!(std::fs::read(&input).unwrap(), original);
    std::fs::remove_dir_all(&dir).ok();
}

#[test]
fn uppercase_wav_extension_round_trips_with_riff_header() {
    let dir = temp_dir();
    let input = dir.join("input.WAV");
    let output_path = dir.join("output.WAV");

    let spec = hound::WavSpec {
        channels: 1,
        sample_rate: 48_000,
        bits_per_sample: 16,
        sample_format: hound::SampleFormat::Int,
    };
    let mut wav = hound::WavWriter::create(&input, spec).unwrap();
    for _ in 0..480 {
        wav.write_sample(100i16).unwrap();
    }
    wav.finalize().unwrap();

    let output = Command::new(env!("CARGO_BIN_EXE_nnnoiseless"))
        .arg(&input)
        .arg(&output_path)
        .output()
        .unwrap();

    assert!(
        output.status.success(),
        "uppercase WAV round-trip must succeed: {}",
        String::from_utf8_lossy(&output.stderr)
    );
    let written = std::fs::read(&output_path).unwrap();
    assert!(
        written.len() > 44 && &written[..4] == b"RIFF",
        "output.WAV must carry a RIFF header, not raw PCM"
    );
    std::fs::remove_dir_all(&dir).ok();
}

#[test]
fn invalid_model_arguments_do_not_truncate_existing_output() {
    let dir = temp_dir();
    let input = dir.join("speech.raw");
    write_raw_input(&input);
    let output_path = dir.join("already-exists.raw");
    let sentinel = b"precious previous render";
    std::fs::write(&output_path, sentinel).unwrap();

    let output = Command::new(env!("CARGO_BIN_EXE_nnnoiseless"))
        .arg(&input)
        .arg(&output_path)
        .arg("--model")
        .arg(dir.join("missing-model.rnn"))
        .output()
        .unwrap();

    assert!(!output.status.success(), "bad model path must fail");
    assert_eq!(
        std::fs::read(&output_path).unwrap(),
        sentinel,
        "validation must run before the existing output is truncated"
    );
    std::fs::remove_dir_all(&dir).ok();
}
