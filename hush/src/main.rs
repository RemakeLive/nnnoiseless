use std::fs::{self, File};
use std::io::BufWriter;

use anyhow::{ensure, Context, Result};
use clap::{arg, Command};
use hound::{SampleFormat, WavReader, WavWriter};
use nnnoiseless_hush::denoise_hush_buffer;

fn main() -> Result<()> {
    let args = Command::new("nnnoiseless-hush")
        .about("Denoise a mono WAV file with Hush at the original sample rate")
        .arg(arg!(<MODEL> "Hush ONNX archive"))
        .arg(arg!(<INPUT> "16-bit PCM WAV input"))
        .arg(arg!(<OUTPUT> "New WAV file"))
        .get_matches();

    let mut reader = WavReader::open(args.value_of("INPUT").unwrap())?;
    let spec = reader.spec();
    ensure!(
        spec.channels == 1 && spec.sample_format == SampleFormat::Int && spec.bits_per_sample == 16,
        "expected a mono 16-bit PCM WAV file"
    );
    let input = reader
        .samples::<i16>()
        .map(|sample| sample.map(|s| f32::from(s) / 32768.0))
        .collect::<Result<Vec<_>, _>>()?;
    let model = fs::read(args.value_of("MODEL").unwrap()).context("reading Hush model")?;
    let output = denoise_hush_buffer(&input, spec.sample_rate as f32, 0.0, &model)?;

    let file = File::create_new(args.value_of("OUTPUT").unwrap()).context("creating output WAV")?;
    let mut writer = WavWriter::new(BufWriter::new(file), spec)?;
    for sample in output {
        writer.write_sample((sample * 32768.0).round() as i16)?;
    }
    writer.finalize()?;
    Ok(())
}
