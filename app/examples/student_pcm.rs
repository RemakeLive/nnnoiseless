//! Raw mono 48 kHz f32le stream for verify-students.py.
use nnnoiseless::engine::Engine;
use std::io::{self, Read, Write};

fn main() -> io::Result<()> {
    let mut engine = Engine::from_path(std::env::args().nth(1).expect("model path"))?;
    let mut bytes = Vec::new();
    io::stdin().read_to_end(&mut bytes)?;
    let (words, tail) = bytes.as_chunks::<4>();
    assert!(tail.is_empty());
    let input: Vec<_> = words.iter().map(|b| f32::from_le_bytes(*b)).collect();
    let mut out = Vec::new();
    engine.process(&input, &mut out)?;
    engine.finish(&mut out)?;
    let mut writer = io::BufWriter::new(io::stdout().lock());
    for x in out {
        writer.write_all(&x.to_le_bytes())?;
    }
    writer.flush()
}
