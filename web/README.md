# nnnoiseless in the browser

[Documentation index](../docs/README.md)

This Vite demo compares an original recording with its denoised output
and supports a live microphone through an AudioWorklet. RNNoise runs at
48 kHz. The optional [Hush backend](../docs/hush.md) runs at 16 kHz and
requires its own model archive.

The [comparison dashboard](../docs/comparison.md) is separate: visit
`/comparison.html` to see the published evaluations and local CPU results.
It does not load model files or use the microphone.

## Requirements

- Rust with the `wasm32-unknown-unknown` target:
  `rustup target add wasm32-unknown-unknown`.
- [wasm-pack](https://rustwasm.github.io/wasm-pack/) on your PATH.
- Node.js 20.19+ within the 20.x series, or Node.js 22.12 or newer, as
  required by the version of Vite in `package-lock.json`.

## Build and run

From the repository root:

```sh
cd web
npm ci
npm run wasm
npm run dev
```

Open the localhost URL printed by Vite.

## Sample library

Choose from 13 clips in nine languages. The first voice matches a browser
language where available. Use **Next voice**, pick a language directly or
open a specific sample with `/index.html?voice=es-mx`. The page shows the
transcript in its original language. It only downloads the selected WAV.

- [Kokoro 82M](../scripts/README-voices.md) provides nine voices, including American and British English.
- [Phonon 40M](../scripts/README-demo.md) provides Mexican and European Spanish, German and an additional English voice.

Change the simulated background to fan, typing, rain or passing traffic.
Light, medium and heavy noise target +15, +6 and 0 dB SNR, measured over
the full clip including its pauses. A shared gain keeps the mix below full
scale. **Clean** skips added noise so you can hear any effect on the voice.
These synthetic examples are for listening, separate from the research benchmarks.

Use **Original** and **Denoised** to switch tracks at the same timestamp.
Click the waveform or scrub the timeline to seek. **Open audio** loads your
own recording without applying the sample sound effects. **Save WAV** exports
48 kHz mono PCM16. **Use samples** returns to your last selected demo.

## Live audio

For live microphone input, use headphones to avoid feedback and grant
microphone access. A deployed demo needs HTTPS for microphone access;
localhost works for development. The browser requests the backend's
sample rate and disables its own echo cancellation, noise suppression,
and automatic gain control in the microphone constraints.

To use Hush, select **Hush — 16 kHz** and load the archive from the
[Hush guide](../docs/hush.md). The decoded-file path can resample other
rates to 16 kHz and back. The microphone path does not resample inside
the worklet and reports a rate mismatch for Hush. The VAD and lookahead
controls apply to the RNNoise path, not Hush.

## Production build and smoke tests

From `web/` after installing dependencies:

```sh
npm run build
npm run preview
```

The build regenerates both WebAssembly targets, type-checks TypeScript,
builds the site, and runs a Node smoke test. After compiling WebAssembly,
run `npm test` to repeat just the smoke test. To exercise the actual Hush
archive as well:

```sh
HUSH_MODEL=/absolute/path/to/advanced_dfnet16k_model_best_onnx.tar.gz npm test
```

Without `HUSH_MODEL`, the model-dependent Hush checks are skipped. The
Node test exercises WebAssembly and its streaming API, not browser
microphone permission, the browser UI, or a hardware audio device.

## How the worklet loads WebAssembly

| Generated directory | wasm-pack target | Used by |
| --- | --- | --- |
| `src/pkg/` | `web` | Main thread as an ES module |
| `src/pkg-worklet/` | `no-modules` | AudioWorklet processor |

The worklet has no `fetch`. The main thread compiles the module and
passes it to the worklet, which initializes it synchronously using the
generated glue. Neither generated directory is committed. Vite can
deduplicate the WebAssembly assets when their contents are identical.
The build includes Hush's Tract runtime, but never embeds the model bytes.

## Source layout

- [src/app/](src/app/) connects the model, audio pipeline, and UI.
- [src/denoise-worklet.ts](src/denoise-worklet.ts) runs the realtime path.
- [smoke-test.mjs](smoke-test.mjs) validates the compiled bindings in Node.

## Comparison browser tests

After building the Vite bundle, install the Playwright browser and run
the local regression suite:

```sh
npx playwright install --only-shell chromium
npm run test:comparison
npm run test:audio
npm run screenshot:waveforms
npm run screenshot:readme
```

The suite starts an isolated HTTP server, serves the built pages under a
subpath and checks the charts against the reports. It also checks keyboard
navigation, the zoom inset, reduced motion, and accessibility on desktop and
mobile layouts. It does not use a microphone or download model weights.

The audio test plays the sample, checks switching and WAV export, and uses a
simulated Chromium microphone. Set `HUSH_MODEL` for the Hush file test.
The waveform command exports the demo canvases for the dashboard. The
README command captures the live Vite comparison component.
