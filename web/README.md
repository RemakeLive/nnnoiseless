# nnnoiseless in the browser

[Documentation index](../docs/README.md)

This Vue 3 and Vite demo compares an original recording with its denoised output
and supports a live microphone through an AudioWorklet. RNNoise runs at
48 kHz. [Hush](../docs/hush.md) runs at 16 kHz. The nine
[FastEnhancer students](../docs/models.md) run at 48 kHz through ONNX Runtime Web.
All audio processing happens on the device.

Visit the [comparison dashboard](../docs/comparison.md) at
`/comparison.html` for published evaluations and local CPU results.
Choose **Compare models** in the studio to inspect the selected engine in
the WebAssembly chart. Select a supported model and choose **Listen** to
open it in the studio. The studio also shows the recorded BC-250 benchmark
for Hush and FastEnhancer alongside the current clip's measured speed.
The dashboard runs without downloading model files or accessing the microphone.

Open **Engine** to search by name, runtime or sample rate. The menu shows
model weight size and algorithmic delay. Choose **Size** to sort all engines
from smallest to largest, then choose it again to restore the runtime groups.
The voice and interface language menus accept native and translated language
names. Use the arrow keys and Enter to choose a result or Escape to cancel.

The studio and dashboard use Vue I18n for all nine sample languages. Switching
languages preserves your recording, playback position and chart selections.
Links with `?lang=en` or `?lang=es` open in the specified language. Choose
the sample voice independently. See the [localization guide](../docs/i18n.md).

## Narrated tour and video export

Choose **Watch tour** on the comparison page and press **Play**. The English
tour has a chapter menu, a scrubber and wide and vertical layouts. Space
toggles playback and the left and right arrows skip five seconds. Copy the
address to share a chapter, for example
`comparison.html?tour=vertical&chapter=after`. Ordinary dashboard visits
do not load the tour's speech or inference files.

After building the web app, use Playwright Chromium and FFmpeg with libx264
and AAC on your PATH. From the `web` directory, run

```sh
npm run test:tour
npm run video
```

This writes both 30 fps MP4s, PNG covers and SRT captions to `web/exports/`.
Use `npm run video -- wide` for 1920×1080 or `npm run video -- vertical`
for 1080×1920. Rerunning replaces the selected exports. The videos include
visible captions. The exporter uses a fixed frame clock, so rendering can
take longer than playback without dropping frames. It needs no microphone,
screen sharing or system audio capture.

The [script](src/tour/script.json) holds speech and caption breaks as
word offsets and seconds within each take. After changing the text, use the
[Kokoro setup](../scripts/README-voices.md) and run
`.cache/kokoro/env/bin/python -B scripts/generate_tour.py` from the repository
root. Review caption timing and any spoken benchmark numbers after edits.
Heart narrates and George reads the listening sample. The studio's
synthetic fan runs at +6 dB active-speech SNR. Both passes use the same
mix and output gain. Only the second passes through RNNoise.

To reuse the visuals, pass a prepared soundtrack, the current time in
seconds and the desired layout to [FilmFrame](src/tour/FilmFrame.vue).
The [listening test](src/tour/ListeningTest.vue) draws the actual samples.
The [chart scene](src/tour/ChartScene.vue) drives the shared
[FrontierPlot](src/comparison/FrontierPlot.vue) with explicit progress.
The dashboard uses viewport entry and data changes to animate that plot.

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

## Local Voice Isolator

On Linux with Python 3.14, venv and curl, run the following in `web/` after the
usual setup. The installer creates a separate Python environment, checks the
pinned SHA-256 digests and keeps [Moonbox’s FP16 ONNX export of Inworld Voice Isolator](https://huggingface.co/moonbox-dev/voice-isolator-realtime-ONNX),
its streaming helper, license and notice in `../.cache/voice-isolator/`.

```sh
npm run setup:isolator
npm run dev
```

Open [Voice Isolator in the studio](http://127.0.0.1:5173/?engine=voice-isolator)
or refresh the existing studio and choose **Voice Isolator**. Both Vite dev
and preview support it on loopback. The browser sends mono 48 kHz samples
to a Python process on the same machine. Audio stays in memory. Switching
engines or recordings cancels the current job. The service accepts one job
at a time and clips up to ten minutes. Start with a short sample. On a BC-250
a 7.48 s sample took about 85 s of CPU inference and several GiB of memory.
Live monitoring requires a different engine.

The dashboard links to the published Xeon reference for this engine. The
studio timer includes local model startup. The static Pages build contains
neither the service nor these weights. After building, run
`npm run test:isolator` to exercise the local model and WAV export in Chromium.

## Sample library

Choose from 13 clips in nine languages. The first voice matches a browser
language where available. Use **Next voice**, pick a language directly or
open a specific sample with `/index.html?voice=es-mx`. The page shows the
transcript in its original language. It only downloads the selected WAV.

- [Kokoro 82M](../scripts/README-voices.md) provides nine voices, including American and British English.
- [Phonon 40M](../scripts/README-demo.md) provides Mexican and European Spanish, German and an additional English voice.

Choose fan, keyboard, rain or traffic. The browser fetches the required
[recordings](public/noise/credits.json) on demand. **Noise only** solos the
background. **New take** varies the events. **Clean** bypasses the mixer.
Presets target +15, +6 and 0 dB SNR during active speech. Fine-tune by
0.5 dB and compare the target to the measured value. **Use synthetic**
generates the selected scene locally without downloading noise samples.
Switch back with **Use recordings** at the same listening position and SNR.
**Copy mix link** shares a reproducible example. See
[Studio noise scenes](../docs/noise-scenes.md) for the calibration,
acoustic comparison, listening test and preparation script.

Use **Original** (Alt+A) and **Denoised** (Alt+B) to switch at the same timestamp.
Click the waveform or scrub the timeline to seek. **Open audio** loads your
own recording without applying the sample sound effects. **Save WAV** exports
48 kHz mono PCM16. **Use samples** returns to your last selected demo.

Both pages respect changes to the operating system's reduced motion setting.
The header control also lets you reduce motion just for this site. The
preference persists locally. Playback and seeking remain available.

## Live audio

For live microphone input, use headphones to avoid feedback and grant
microphone access. A deployed demo needs HTTPS for microphone access;
localhost works for development. The browser requests the backend's
sample rate and disables its own echo cancellation, noise suppression,
and automatic gain control in the microphone constraints.

## Engines

RNNoise starts immediately without fetching external model files. Select
**Hush** or a **FastEnhancer** preset to load it automatically from the site's
own `models/` directory. The demo reuses each download for the lifetime of the page.
Use `?engine=tono9&voice=es-mx` to open a particular combination.

- Start with **tono9** for noisy speech and room echo. Try **sala75** and
  **mix90** on the same recording. **Tiny** is the lightest live option.
- ONNX Runtime and its WebAssembly module load only for FastEnhancer.
  A dedicated worker keeps the model's state and compensates for its delay
  on files. Live audio uses a bounded queue. If inference cannot keep up,
  monitoring stops and suggests a smaller model. The meter shows output peak.
- Hush resamples files to 16 kHz and back. Live audio requests 16 kHz
  directly. The meter shows the model's signal quality estimate.
- The attenuation limit applies to RNNoise and Hush. Speech gate and file
  lookahead are RNNoise controls.

See [model sources and notices](public/licenses/models.txt). Hush's archive
uses a `.bin` extension to prevent transparent HTTP gzip decoding.
The contents match the [released archive](../docs/hush.md).

## Production build and smoke tests

From `web/` after installing dependencies:

```sh
npm run build
npm run preview
```

The build regenerates both WebAssembly targets, checks Vue templates and
TypeScript with `vue-tsc`, builds the site, validates all translation
catalogs and runs a Node smoke test. After compiling WebAssembly,
run `npm test` to repeat the checks. They verify model SHA-256 digests,
exercise RNNoise and Hush, and use the bundled Hush model by default.

## Publish to GitHub Pages

From `web/`, with Git credentials for the repository and Playwright Chromium installed, run

```sh
npm run build
npm run test:comparison
npm run test:audio
npm run test:languages
npm run test:mixer
npm run test:scenes
npm run test:languages
npm run publish:pages
```

The last command publishes the contents of `dist/` including `.nojekyll`
to `origin/gh-pages` using a temporary Git index. It preserves existing
branch history and skips identical builds. Configure Pages once to deploy
from the root of this dedicated branch. The build runs locally and needs
no project Actions workflow.

## How the worklet loads WebAssembly

| Generated directory | wasm-pack target | Used by |
| --- | --- | --- |
| `src/pkg/` | `web` | Main thread as an ES module |
| `src/pkg-worklet/` | `no-modules` | AudioWorklet processor |

The worklet has no `fetch`. The main thread compiles the module and
passes it to the worklet, which initializes it synchronously using the
generated glue. Neither generated directory is committed. Vite can
deduplicate the WebAssembly assets when their contents are identical.
Hush's Tract runtime is compiled into WebAssembly. The model is fetched separately.

## Source layout

- [src/Studio.vue](src/Studio.vue) connects the controls to [audio composables](src/app/).
- [src/comparison/Comparison.vue](src/comparison/Comparison.vue) renders the dashboard and benchmark components.
- [src/i18n.ts](src/i18n.ts) registers the [message catalogs](src/locales/) and resolves the active language.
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
navigation, live language switching, the zoom inset, reduced motion and
accessibility on desktop and mobile layouts. The dashboard loads no model weights.

The audio test checks every preset, on-demand model loading, switching,
WAV export and a simulated Chromium microphone.
The waveform command exports the demo canvases for the dashboard. The
README command captures the live Vite comparison component.
