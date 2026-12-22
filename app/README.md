# denoise-tray

Linux noise suppression for calls on a PipeWire desktop, with English as the default interface language. Switch to Spanish in the Settings tab. The General tab chooses the input microphone and model. The Devices tab manages up to six independent virtual devices. On first run, the first microphone is enabled and ready to start. Each slot is either a virtual microphone (Audio/Source) carrying the denoised input voice, or a virtual output (Audio/Sink) capturing call audio and monitoring it, denoised, on a chosen physical device. Slots can be renamed freely; names become the PipeWire node descriptions. Multiple virtual microphones broadcast the same denoised voice; every virtual output runs its own independent denoiser. Press **Start** to instantiate the configured devices. The button turns green while running, the tray icon follows the same state, and the bar under the button shows the denoised output level. The **Gain** slider below the meter changes the level of all denoised microphones and monitor outputs immediately, from −6 to +6 dB (default 0 dB). Everything is saved to `$XDG_CONFIG_HOME/denoise-tray.conf` (or `~/.config/`) and restored on the next launch. Closing the window hides it if a tray host is available. The tray menu can show the window, toggle Start/Stop or quit.

Language and theme changes take effect immediately. The input and monitor menus list PipeWire sources and sinks at launch. Labels use the node description, nickname or name, with numbers for duplicates. **Mostrar todos los dispositivos/Show all devices** includes nodes marked virtual. Saved selections stay visible and the app excludes its own virtual devices. The config stores PipeWire `node.name` values. Reselect any old ALSA entries marked unavailable.

- For outgoing speech, enable a microphone row, choose the physical input on General, and select the virtual microphone by name in the call application.
- For incoming speech, enable an output row and select that virtual output in the call application. **Monitor on** offers **Off** (process without playback), **System default** (let PipeWire choose the playback device), or a specific device. The config stores these as an empty value, `@default`, or the device name. Avoid routing the monitor back into the virtual sink.

A green square means the microphone is processing audio or the monitor has rendered queued audio in the last 250 ms. An output stays gray with monitoring off or while playback is waiting for audio. With only outputs enabled, the input selector is disabled and the level meter follows denoised output audio. If the microphone fails to open, the app warns you once and keeps enabled outputs running. Losing an explicitly selected microphone during streaming stops audio with an error. A monitor failure disables only that monitor and displays a warning.

Each direction has its own denoiser state and uses the selected model. Incoming audio goes only to the selected playback device. Headphones help prevent acoustic feedback. Both virtual devices use mono 48 kHz float audio. Live streams request 480 frames of mono float audio at 48 kHz. PipeWire handles hardware conversion. If the negotiated stream rate differs, the worker resamples to or from 48 kHz. Monitor playback buffers a quantum plus at least 512 frames before starting or recovering from starvation. Its queue limit follows the playback quantum. Live queues drop old samples on overflow. Independent hardware clocks can drift. PipeWire chooses the actual quantum.

## Build and run

Use stable Rust, CMake, a C++ compiler, pkg-config, libclang, PipeWire development headers, and FLTK's X11 dependencies (X11, Xext, Xft, Xinerama, Xcursor, Xrender, Xfixes, Pango and OpenGL). The tray uses KSNI. Run from the workspace root.

```sh
cargo build --release -p denoise-tray
cargo test
cargo test --features engine --lib
cargo test --release -p denoise-tray
target/release/denoise-tray
```

If a local PipeWire installation looks for configuration under /usr/local and the distribution files live under /usr/share, set `PIPEWIRE_CONFIG_DIR=/usr/share/pipewire`.

All five models run inference in Rust. RNNoise uses the built-in weights. The binary embeds the four student exports and loads them directly from memory. The engine validates their graph signatures and tensor shapes, and the app additionally verifies the published SHA-256 for i10. No external inference runtime or model files are needed.

## Exercise both directions without audio hardware

Run with a PipeWire server in your desktop session. Stop any other instance first. The generator needs Python 3 and eSpeak NG. The model argument defaults to rnnoise.

```sh
python3 app/make-test.py /tmp/speech.wav
bin=target/release/denoise-tray
for model in rnnoise tiny base small i10; do
    "$bin" --test /tmp/speech.wav "/tmp/mic-$model.wav" "$model" || exit 1
    "$bin" --offline /tmp/speech.wav "/tmp/file-$model.wav" "$model" || exit 1
    cmp "/tmp/mic-$model.wav" "/tmp/file-$model.wav" || exit 1
done
```

A second native PipeWire client records the virtual microphone and plays a reversed copy of the resampled input into the virtual sink. The test waits for all four mono ports in the PipeWire registry and links them by port ID. It requests a 2,048-frame quantum to give both denoisers time to run on the main loop. Live mode still requests 480 frames. The graph clock paces the microphone. After all four streams enter Streaming, the test repeats a low-level pilot sample until the recorder and virtual sink have both received it. Only then does it send a 12-sample prefix on each leg to mark the start of the payload. The test checks the received call samples, drains the independent denoiser, and compares the 48 kHz monitor queue against offline inference sample for sample. It fails on missing links, timeout, microphone starvation or mismatched call audio. Use unity gain and a 48 kHz graph for this exact comparison. Run the test without a session manager: wireplumber's autoconnect policy can attach extra links to the test nodes even with `node.autoconnect=false`, which intermittently corrupts the bit-exact comparison.

In live mode, the session manager handles system defaults. For an explicit microphone or monitor selection, the worker links its mono DSP port directly to each compatible audio port on the selected source or sink as the ports appear. It skips existing port pairs. The selected device must publish usable audio ports.

Set `DENOISE_TRAY_TRACE=1` to log core synchronization, stream state changes, node IDs, direct links and live loop startup and shutdown to stderr. Each monitor also logs its slot, frames sent and rendered (excluding silence padding), overflow events, dropped frames and priming transitions. Counters restart on format negotiation.

The WAV contains the microphone recording as 16-bit mono PCM at 48 kHz. Reported latency runs from the first microphone submission to reception of its prefix. It excludes hardware latency. The test reads the monitor queue in place of a physical playback callback. While running, inspect the nodes with `pw-cli ls Node` and the links with `pw-link -l`.

## Float verification

The optional reference check needs FFmpeg and a Python environment with NumPy and onnxruntime. Only this development script uses ONNX Runtime.

```sh
python3 app/make-test.py /tmp/speech.wav
cargo build --release -p denoise-tray --example student_pcm
python3 app/verify-students.py /tmp/speech.wav
```

FFmpeg resampled 249,944 frames of 22,050 Hz speech plus seeded noise to 544,096 mono float32 samples at 48 kHz. Both engines received the same bytes. The reference ran ONNX Runtime 1.32.0 on CPU with zero initial caches, carrying state across hops and padding the tail. Results compare all aligned samples before clipping or PCM quantization. The tolerance is a maximum absolute error below 1e-5.

| Model | Hop | Delay in samples | Max absolute error | Bit-identical samples |
|---|---:|---:|---:|---:|
| tiny | 512 | 512 | 9.33930278e-6 | 7,219 |
| base | 512 | 512 | 3.75974923e-6 | 7,157 |
| small | 512 | 512 | 3.12179327e-6 | 7,070 |
| i10 | 320 | 704 | 4.24683094e-7 | 31,025 |

On this x86-64 build all four comparisons passed. Floating-point results can vary with CPU kernels. RNNoise has no corresponding student export. All five offline runs produced 544,096 frames. The release app tests exercised playback framing, split markers, damaged audio detection and monitor queue equality across all models in memory.

All five models also passed the native duplex test on a 48 kHz PipeWire graph with a 2,048-frame quantum. Each microphone WAV matched its offline WAV byte for byte, and all 544,096 monitor samples matched offline inference. This test covers the virtual devices and monitor queue. Desktop device selection and physical playback remain unverified.
