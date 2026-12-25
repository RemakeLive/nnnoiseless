#![cfg(feature = "bin")]

use std::process::Command;

const CLI: &str = env!("CARGO_BIN_EXE_nnnoiseless");

#[test]
fn preset_errors_are_reported_before_io() {
    for (args, expected) in [
        (&["--preset", "fast", "--model", "unused"][..], "--model"),
        (&["--preset", "ultra"], "ultra"),
    ] {
        let output = Command::new(CLI)
            .args(args)
            .args(["missing.pcm", "unused.pcm"])
            .output()
            .unwrap();
        assert_eq!(output.status.code(), Some(2));
        let error = String::from_utf8_lossy(&output.stderr);
        assert!(error.contains("--preset"), "{error}");
        assert!(error.contains(expected), "{error}");
    }
}

#[test]
fn default_and_presets_match_explicit_files() {
    let dir = std::env::temp_dir().join(format!("nnnoiseless-presets-{}", std::process::id()));
    std::fs::create_dir(&dir).unwrap();
    let input = dir.join("input.pcm");
    let output = dir.join("out.pcm");
    let samples: Vec<_> = (0..48000)
        .flat_map(|i| (((i as f32 * 0.035).sin() * 8000.) as i16).to_le_bytes())
        .collect();
    std::fs::write(&input, &samples).unwrap();
    let render = |args: &[&str]| {
        let status = Command::new(CLI)
            .args(args)
            .arg(&input)
            .arg(&output)
            .status()
            .unwrap();
        assert!(status.success());
        let bytes = std::fs::read(&output).unwrap();
        assert_eq!(bytes.len(), samples.len());
        bytes
    };
    let default = render(&[]);
    assert!(default == render(&["--model", "src/weights.rnn"]));
    assert!(default != render(&["--phase-compensation"]));
    for (preset, path) in [
        ("fast", "src/presets/variant-small.rnn"),
        ("balanced", "src/presets/candidate-balanced.rnn"),
        ("best", "src/presets/variant-large.rnn"),
    ] {
        let actual = render(&["--preset", preset]);
        assert!(actual != default);
        assert!(actual == render(&["--model", path]));
    }
    std::fs::remove_dir_all(dir).unwrap();
}
