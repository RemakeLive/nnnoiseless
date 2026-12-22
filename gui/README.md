# Desktop GUI

Real-time microphone denoising and WAV processing with every model in this
repository. The design system and architecture are in [DESIGN.md](DESIGN.md).

## Run

```sh
cd gui
cargo run --release                # or: cargo run --release -- input.wav
```

On Linux, building needs the ALSA headers (`libasound2-dev` on Debian,
`alsa-lib` on Arch). Audio goes through PulseAudio or PipeWire when available.

## Use

- **LIVE** processes the microphone until **STOP**. Input and output scroll
  together, and the dimmed shape behind the output is what was removed. The run
  is then kept as a take (its first five minutes) that you can save or process again.
- **LISTEN** plays the input or output while live. Use headphones: speakers next
  to a microphone feed back.
- **OPEN**, **DENOISE FILE** and **SAVE** process a WAV file. Results are 48 kHz, 16 bit.
- The **equalizer** shapes the signal before the model hears it.
- Drag knobs vertically, or scroll. Double click restores the initial value.

Every setting applies immediately while live. For a file, denoise it again.
Choose the microphone and playback device before going live.

## Models

| Models | Needs |
| --- | --- |
| FastEnhancer large, RNNoise original | Nothing: they are part of the program |
| RNNoise fast, balanced, best | `variant-small.rnn`, `candidate-balanced.rnn`, `variant-large.rnn` |
| FastEnhancer nano, base, mini, rb50, rc05 | `<name>.onnx` and ONNX Runtime 1.24 or later |
| Your own RNNoise model | **ADD .RNN** |

Model files are looked up in `$NNNOISELESS_MODELS`, in `models/` next to the
program, and in this checkout. ONNX Runtime is taken from `$ORT_DYLIB_PATH` (an
absolute path), from next to the program, or from the system library folder.

The three RNNoise presets are not bundled because their
[redistribution terms are under review](../docs/models.md#native-rnnoise).
FastEnhancer models have no adjustable parameters, so those controls are inactive.
When distributing the program, include the
[FastEnhancer license](../web/public/licenses/FastEnhancer-MIT.txt).

## Develop

```sh
cargo test --workspace
cargo run -p gui-widgets --example gallery     # every component
cargo run -p gui-engine --example devices      # sound devices and models found
GUI_SNAPSHOT_DIR=/tmp/shots cargo test -p nnnoiseless-gui   # one PNG per state
```
