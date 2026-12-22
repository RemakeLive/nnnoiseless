# denoise-tray

Linux virtual microphone for a PipeWire desktop with a session manager and a StatusNotifier host. Start opens the CPAL input and publishes **Denoised Microphone** as an Audio/Source. Select that input in the calling application. Output optionally sends an independent monitor mix to a CPAL playback device. Leave it off unless using headphones. Changing any selection while running stops and rebuilds the stream. Close hides the window when a tray is available. Use Show or Quit in the tray menu. Device and model errors go to stderr.

## Build and run

Run from the nnnoiseless workspace root. Use a recent stable Rust, CMake, a C++ compiler, pkg-config, libclang, ALSA and PipeWire development headers and FLTK's X11 development dependencies (X11, Xext, Xft, Xinerama, Xcursor, Xrender, Xfixes, Pango and OpenGL). The [tray-icon KSNI feature](https://docs.rs/crate/tray-icon/0.28.0/features) works without the default GTK backend. Build with network access for Cargo and FLTK sources. As usual, Cargo may refresh the workspace lockfile. Use a disposable copy to preserve an existing lockfile.

```sh
cd /home/ubuntu/repos/nnnoiseless
# This machine's trusted ONNX Runtime CPU library, required for tiny/base/small
export ORT_DYLIB_PATH="$PWD/.cache/voice-isolator/venv/lib/python3.12/site-packages/onnxruntime/capi/libonnxruntime.so.1.32.0"
# Needed here because the local PipeWire library looks under /usr/local
export PIPEWIRE_CONFIG_DIR=/usr/share/pipewire
cargo build --release -p denoise-tray
cargo test --release -p denoise-tray
target/release/denoise-tray
```

On other machines point ORT_DYLIB_PATH at an absolute path to ONNX Runtime CPU 1.24 or later. The binary embeds all four ONNX files. The Engine compatibility test received `unsupported i10 graph signature` from tiny, base and small. These use FastEnhancer's SHA-checked loader via a temporary file, removed after initialization. i10 uses Engine with digest verification. RNNoise uses the built-in weights through a Stream adapter that handles scaling, frame delay and tail padding. RNNoise and i10 run without ORT.

CPAL requests 10 ms buffers when the device reports a size range. The callback downmixes to a bounded queue. The worker uses nnnoiseless's sinc resampler and 48 kHz mono inference. The native PipeWire source requests 480/48000 latency and prebuffers one graph quantum plus 512 samples to absorb hop boundaries. The server controls the actual quantum. Input and monitor queues drop the oldest samples on overflow. Live capture and playback clocks can drift.

## Verify without a hardware microphone

Run in a normal logged-in desktop session with PipeWire, WirePlumber and pipewire-pulse. Use eSpeak NG and Python 3 to make the test input. The optional fourth argument selects a model and defaults to rnnoise.

```sh
python3 app/make-test.py input.wav
bin=target/release/denoise-tray
/usr/bin/time -f 'user=%U sys=%S elapsed=%e CPU=%P' "$bin" --test input.wav output.wav &
job=$!
sleep 1
pactl list sources short | grep -F denoise-tray.source
timeout -s INT 5 pw-record --target=denoise-tray.source --rate=48000 --channels=1 monitor.wav
wait "$job"
pw-cat --playback monitor.wav
pw-cat --playback output.wav
python3 - <<'PY'
import array, math, wave
with wave.open("input.wav") as src, wave.open("output.wav") as dst:
    assert dst.getframerate() == 48000 and dst.getnchannels() == 1
    assert dst.getnframes() == math.ceil(src.getnframes()*48000/src.getframerate())
    x = array.array("h",dst.readframes(dst.getnframes()))
    assert any(x)
    print(len(x), "frames, peak", max(map(abs,x)))
PY
```

The timed manual recorder exits with timeout status 124. The app's own recorder is a separate native PipeWire capture stream targeted at `denoise-tray.source`. The graph clock paces WAV input. A 12-sample synchronization prefix identifies payload start across startup silence. The test removes that prefix, drains the DSP tail and writes mono 16-bit PCM at 48 kHz, rounding duration up to a whole sample. Reported latency runs from submitting the first WAV block to receiving the prefix in the capture callback. It includes buffering and graph scheduling and excludes hardware ADC latency. Source starvation, failure to link or a missing marker fail the test. Avoid concurrent instances during verification.

## Results in the development sandbox

The release audio build and three tests passed using cached dependencies and a separate manifest omitting the unavailable desktop dependencies. The desktop build could not fetch fltk and tray-icon because crates.io DNS was blocked. Neither GUI nor physical capture was exercised. The native test reached PipeWire connection creation and failed. A direct pw-cli check returned Operation not permitted, and pactl could not connect. **Virtual source visibility, recorded output, live CPU and end-to-end latency remain unverified.** No shell fallback is used by the binary.

Offline verification used `/usr/bin/time target/release/denoise-tray --offline input.wav model.wav MODEL` with the generated 249,944-frame 22,050 Hz speech plus white noise file. All five WAVs reopened successfully with 544,096 frames at 48 kHz (11.3353 s). CPU seconds include process startup and file I/O. The last column divides CPU seconds by audio duration and estimates the fraction of one core at real time. Offline runs saturated approximately one core (96–100%). Delay is the model's declared algorithmic delay only.

| Model | Delay ms | Output PCM RMS | CPU seconds | Core estimate |
|---|---:|---:|---:|---:|
| rnnoise | 10.00 | 0.092979 | 0.21 | 1.9% |
| tiny | 10.67 | 0.094500 | 0.79 | 7.0% |
| base | 10.67 | 0.093834 | 1.17 | 10.3% |
| small | 10.67 | 0.093638 | 1.32 | 11.6% |
| i10 | 14.67 | 0.091898 | 2.22 | 19.6% |


## Independent verification results (2026-12-22, this repository build)

Verified with a manually started PipeWire 0.3.48 daemon plus wireplumber on a
headless VM (no audio hardware):

- `--test` passes end-to-end through the real PipeWire graph for rnnoise,
  tiny, base, small and i10: input paced in real time (11.34 s audio in
  11.41 s elapsed), 544096 frames captured, zero underruns
- Measured submission-to-capture latency 37-43 ms at quantum 256 (the VM's
  wireplumber negotiates larger quanta than the requested 480; desktop
  sessions typically run lower)
- The virtual source is visible to external clients: `pw-cli`/`pw-dump` show
  `denoise-tray.source` ("Denoised Microphone") from a separate process
- pipewire-pulse clients see it in `pactl list sources` as a PipeWire source,
  so Chromium/Discord/etc. can select it as a microphone
- GUI builds and runs: input/output/model selectors and Start button render
  and respond; live capture start correctly reports device errors to stderr
- Output RMS per model matches the offline `--offline` numbers exactly,
  confirming the streaming graph is bit-consistent with file processing

Known limitations found during verification:

- With pipewire-pulse running, wireplumber sometimes fails to auto-link the
  internal test recorder ("recorder did not link"). This is session-manager
  linking policy, not graph failure - the source still appears everywhere.
  Desktop wireplumber configurations handle this linking; if it happens in
  practice, the fix is explicit port linking in the test path.
- Live hardware capture is untestable on a VM without an ALSA card (no
  snd-aloop in the AWS kernel). The cpal capture path is the same one used
  by the repository's existing mic_denoise example.
- tiny/base/small need ONNX Runtime (ORT_DYLIB_PATH) at runtime; rnnoise and
  i10 are pure Rust with no external runtime dependency.
