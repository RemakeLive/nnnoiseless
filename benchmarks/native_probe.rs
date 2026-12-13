//! Timing probe for the default 48 kHz RNNoise model.
//! Build with the same release-profile library used by the CLI.
use nnnoiseless::{DenoiseState, FRAME_SIZE};
use std::{env, fs, io, time::Instant};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let args: Vec<_> = env::args_os().skip(1).collect();
    if args.len() != 2 {
        return Err("usage: native_probe input.f32le output.f32le".into());
    }
    let bytes = fs::read(&args[0])?;
    if bytes.is_empty() || bytes.len() % 4 != 0 {
        return Err("expected a nonempty mono f32le file".into());
    }
    let input: Vec<_> = bytes
        .chunks_exact(4)
        .map(|b| f32::from_le_bytes(b.try_into().unwrap()) * 32768.0)
        .collect();
    if !input.iter().all(|x| x.is_finite()) {
        return Err("nonfinite input".into());
    }
    let mut state = DenoiseState::new();
    let latency_frames = state.latency_frames();
    let input_frames = input.len().div_ceil(FRAME_SIZE);
    let mut output = vec![0.0; (input_frames + latency_frames) * FRAME_SIZE];
    let mut frame = [0.0; FRAME_SIZE];
    let mut hops = Vec::with_capacity(input_frames + latency_frames);

    let wall = Instant::now();
    for (index, out) in output.chunks_exact_mut(FRAME_SIZE).enumerate() {
        frame.fill(0.0);
        if let Some(remaining) = input.get(index * FRAME_SIZE..) {
            let n = remaining.len().min(FRAME_SIZE);
            frame[..n].copy_from_slice(&remaining[..n]);
        }
        let start = Instant::now();
        state.process_frame(out, &frame);
        hops.push(start.elapsed().as_nanos());
    }
    let elapsed = wall.elapsed().as_nanos();
    let start = latency_frames * FRAME_SIZE;
    let aligned = &output[start..start + input.len()];
    if !aligned.iter().all(|x| x.is_finite()) {
        return Err("nonfinite output".into());
    }
    let bytes: Vec<_> = aligned
        .iter()
        .flat_map(|&x| (x / 32768.0).to_le_bytes())
        .collect();
    fs::write(&args[1], bytes)?;
    use io::Write;
    let stdout = io::stdout();
    let mut lock = stdout.lock();
    writeln!(lock, "{elapsed} {FRAME_SIZE} {}", start)?;
    for ns in hops {
        writeln!(lock, "{ns}")?;
    }
    Ok(())
}
