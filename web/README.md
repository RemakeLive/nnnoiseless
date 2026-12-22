# nnnoiseless in the browser

[Documentation index](../docs/README.md)

This Vue 3 and Vite demo compares an original recording with its denoised output
and supports a live microphone through an AudioWorklet. RNNoise runs at
48 kHz. The
[FastEnhancer students](../docs/models.md) run at 48 kHz through ONNX Runtime Web.
All audio processing happens on the device.

Visit the [comparison dashboard](../docs/comparison.md) at
`/comparison.html` for published evaluations and local CPU results.
Choose **Compare models** in the studio to inspect the selected engine in
the WebAssembly chart. Select a supported model and choose **Listen** to
open it in the studio. The studio shows model information under Denoising and
the current clip's measured speed under the player.
The dashboard runs without downloading model files or accessing the microphone.

Open **Engine** to search by name, runtime or sample rate. The menu shows
model weight size and algorithmic delay. Choose **Size** to sort all engines
from smallest to largest, then choose it again to restore the runtime groups.
The voice and interface language menus accept native and translated language
names. Use the arrow keys and Enter to choose a result or Escape to cancel.

The studio and dashboard use English by default and offer nine interface
languages through Vue I18n. Switching languages preserves your recording, playback position and chart selections.
Links with `?lang=en` or `?lang=es` open in the specified language. Choose
the sample voice independently. See the [localization guide](../docs/i18n.md).

## Narrated tour and video export

Choose **Watch tour** on the comparison page and press **Play**. English
narration plays by default. Choose the existing Spanish track with
`voice=es`. The CC selector defaults to your interface language. Changing
subtitles keeps the same audio and playback position. Space toggles playback
and the arrows skip five seconds. This link starts the technical listening
test in English with Spanish subtitles and Spanish controls.

`comparison.html?tour=wide&lang=es&voice=en&sub=es&cut=tech&chapter=listen`

Use `sub=off` to hide captions or `music=off` to mute the backing track.

| Edit | Length at 1× | Default with `auto` |
| --- | --- | --- |
| `samples` | 25 s | 9:16 |
| `reel` | 30 s | 9:16 |
| `short` | 52 s | 9:16 |
| `main` | 72.5 s | 16:9 |
| `tech` | 3 min 10 s | 16:9 |
| `loop` | 72.5 s, repeats after Play | 16:9 |

The [25-second listening edit](comparison.html?tour=vertical&cut=samples)
plays ten different sentences, one per model. The technical edit includes
the same sequence. Each example starts with the same desk fan recording at
+6 dB SNR. A 180 ms crossfade centered at 850 ms brings in the model output
without restarting the sentence. The waveform and switch follow the audio
clock. The comparison page lets you audition all models on **one identical
utterance** for a controlled comparison. It fetches one FLAC reel only
when you first press a sample button. No model download is needed.

### Export

Install Playwright Chromium and FFmpeg with libx264 and AAC. The browser
tests use the built app. The exporter starts a local Vite server and uses
a fixed frame clock, independent of screen refresh and CPU speed. From
`web/` run

```sh
npm run test:tour
npm run video -- vertical --cut=samples --lang=both --sub=voice
npm run video -- auto --lang=es --sub=voice --cut=main,reel --output=exports/impacto
npm run video -- auto --cut=all --lang=en --sub=all
npm run video -- vertical --cut=reel,short --lang=en --sub=es
npm run video -- wide --cut=main --lang=en --sub=voice --no-music
npm run video -- wide --cut=short --lang=en --encoder=webcodecs
npm run video -- --cut=all --srt-only
```

With no arguments, export the English main cut in both layouts at 30 fps.
Use `wide` for 1920×1080, `vertical` for 1080×1920, or `both` to force
both layouts. Choose `es`, `en`, or `both` for the language. Provide a
comma-separated list of cuts or `all` for the five distinct edits.
Exporting `loop` yields one cycle. Available speeds are 0.85, 1, 1.15, 1.25
and 1.5. Use 1× for listening comparisons. The default
`--encoder=ffmpeg` preserves pitch when changing speed.

Experimental `--encoder=webcodecs` encodes one H.264 picture per run of
identical frames (0.1 bits per pixel-frame, scaling with resolution) and
uses stereo Opus (160 kbps) because headless Chromium lacks AAC encoding.
Mediabunny builds a fast-start MP4 in browser memory. Some players lack
Opus-in-MP4 support. File size and quality can differ from libx264 CRF 16.
Changing speed resamples the mix and changes pitch. Two format notes: the
video is variable-frame-rate because runs of identical frames collapse
into single long-duration pictures (the timeline is exact; editors that
demand constant frame rate should use the ffmpeg encoder), and color is
full-range with correct container tags — players honoring the tags render
correct colors, but pipelines that assume tv-range without reading tags
shift brightness slightly. If browser encoding fails, the exporter logs
the error and runs FFmpeg with the same captures.

Each export in `web/exports/` includes an MP4, a PNG cover and timed SRT
files. The default `--sub=all` writes one SRT per language. FFmpeg also
embeds selectable captions. WebCodecs keeps them as sidecars only.
For YouTube, upload each SRT under its corresponding language. For fixed
captions on social media, pass a language such as
`--sub=es` or use `--sub=voice` to match the narration. With `--sub=off`
the MP4 has no captions and the voice transcript stays in a separate SRT.
`--no-music` removes the score. Repeating a configuration replaces its exports.

### Subtitle-only translations

The [subtitle catalog](src/tour/subtitles.ts) combines English and Spanish
with [translation files](src/tour/subtitles/) for Brazilian Portuguese,
French, Italian, Japanese, Simplified Chinese, Hindi and German. To add a
language, copy one of these files to a new BCP 47 filename such as `nl.json`.
Translate all values, keeping the IDs and each `|` break in the same order.
Use `node tests/locales.mjs` to check coverage and `?tour=wide&sub=nl` to
preview it. Run `npm run video -- --srt-only --cut=all` to export subtitles
using the existing narration. This skips voice generation and video encoding.
For embedded MP4 tracks, also add the ISO 639-2 language code to
[SubtitleExporter](src/presentation/SubtitleExporter.mjs).

### Voice, audio and timing

The [bilingual script](src/tour/script.json) defines whole-second take
lengths. A vertical bar marks the preferred caption break. The player finds
a nearby quiet interval in each narration recording. The four-second opening
uses a 480 ms crossfade to large centered at 2.16 s in the pause between
questions. The second caption and the switch share that clock. The film then
compares published model sizes.
Each square represents one MB. The matrix counts wins out of 431 recordings.
The CPU race uses the measured median for the same clip in each lane. Its
clock compresses time after the first two finishes.

English and Spanish narration use F5 from [Supertonic 3](https://huggingface.co/Supertone/supertonic-3/tree/3cadd1ee6394adea1bd021217a0e650ede09a323).
Download the linked revision's `onnx` and `voice_styles` directories into
one folder. Install FFmpeg, NumPy, ONNX Runtime, SoundFile and
`supertonic==1.3.1`. From the repository root, run

```sh
python -B scripts/supertonic_narration.py /path/to/supertonic-3 /path/to/wavs
python -B scripts/import_tour.py /path/to/wavs --narration --studio
```

Both commands accept `--lang es --only room` to regenerate one take.
The studio import runs large offline at 48 kHz, softens noise in pauses
and fits the audio to the existing cue durations. The opening, model demos
and matched listening reel bypass this processing. Use `music=off` to
review the narration without the score.

For new readings, export dry WAVs under `<folder>/<es|en>/<cue id>.wav`.
From the repository root, import them with NumPy and FFmpeg. Rebuild the
listening reel with the [local Voice Isolator](#local-voice-isolator) environment
whenever the sample, model weights or background change.

```sh
.cache/phonon/env/bin/python -B scripts/import_tour.py /path/to/folder
.cache/voice-isolator/venv/bin/python -B scripts/tour_examples.py
```

The opening and [five model examples](src/tour/examples.json) use Kokoro
82M v1.0 with Dora (Spanish, 0.95×) and Heart (US English, 1×). Run the
first command with [voice dependencies](../scripts/requirements-voices.txt)
and the second in the local Voice Isolator environment. Both need FFmpeg.

```sh
python -B scripts/kokoro_wave.py /path/to/wavs
.cache/voice-isolator/venv/bin/python -B scripts/render_wave_examples.py /path/to/wavs
```

For custom recordings, provide mono WAVs named `es-before-0.wav`,
`es-before-1.wav`, `es-large.wav`, etc. and the corresponding `en-` files.
Pass IDs such as `before large` after the folder to render just those pairs.
Each FLAC contains the original followed by the aligned filtered output
(4 seconds per side for the opening and 2.5 seconds for each model).
The renderer calibrates speech against a fixed fan at −35.5 dBFS RMS.

The studio mixes the recorded desk fan at
+6 dB active-speech SNR with seed 731. The ten streaming graphs flush their
delayed tails. The teacher uses the local FP16 ONNX export. A single gain
applies to the whole listening reel. Music and transitions are silent during
the examples. These samples illustrate the sound. The published benchmark
and local timing use different inputs documented in [the comparison guide](../docs/comparison.md).

Run `npm run audio:design` in `web/` to rebuild the music. The script also
exports a separate background reel that is unused by the player. The offline
[Tone.js](https://tonejs.github.io/) sampler uses a piano, vibraphone,
frame drum and shaker from [Versilian](https://github.com/sgossner/VCSL).
The [manifest](scripts/score-sources.json) pins the CC0 samples and their
checksums. The first run downloads them into `.cache/tour-score/`. Chromium
and FFmpeg render the music to FLAC. The player uses the bundled audio,
lowers the score during speech and excludes it from listening examples.

### Reuse

[Edit lists](src/tour/editions.ts) select scenes. The [timeline](src/presentation/Timeline.ts)
uses seconds for captions, playback and seeking. [FilmFrame](src/tour/FilmFrame.vue)
composes the [presentation components](src/presentation/) and drives the same
[FrontierPlot](src/comparison/FrontierPlot.vue) as the dashboard.
[VideoExporter](src/presentation/VideoExporter.mjs) reuses unchanged frames
and repeated scenes within each layout and language. When adding an animation,
update `frameKey` to cover its last moving frame and check both orientations.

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

Choose from 27 clips in nine languages. The first voice matches a browser
language where available. Use **Next voice**, pick a language directly or
open a specific sample with `/index.html?voice=es-mx`. The page shows the
transcript in its original language. It only downloads the selected WAV.

When a sentence has multiple recordings, use **⇄** to cycle through voices
without changing the text, background seed, SNR target or denoiser. Search
by model, voice or scenario in the picker. Spanish options include a video
call, gaming, streaming and a street conversation. For the same sentence,
playback matches the quietest reading using integrated LUFS. The gain applies
equally to both tracks and leaves inference and WAV exports unchanged.
After replacing a take, run `python3 scripts/measure_voices.py` from the root. Explicit voice links keep their original recording.

- [ZONOS3-Mini, Reverb TTS and Supertonic 3](../scripts/README-voices.md#alternate-takes) provide ten alternate takes.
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
a **FastEnhancer** preset to load it automatically from the site's
own `models/` directory. The demo reuses each download for the lifetime of the page.
Use `?engine=large&voice=es-mx` to open a particular combination.

- Start with **large** for noisy speech and room echo. Try **base** and
  **mini** on the same recording. **nano** is the lightest live option.
- ONNX Runtime and its WebAssembly module load only for FastEnhancer.
  A dedicated worker keeps the model's state and compensates for its delay
  on files. Live audio uses a bounded queue. If inference cannot keep up,
  monitoring stops and suggests a smaller model. The meter shows output peak.
- Attenuation limit, speech gate and file lookahead are RNNoise controls.

See [model sources and notices](public/licenses/models.txt).

## Production build and smoke tests

From `web/` after installing dependencies:

```sh
npm run build
npm run preview
```

The build regenerates both WebAssembly targets, checks Vue templates and
TypeScript with `vue-tsc`, builds the site, validates all translation
catalogs and runs a Node smoke test. After compiling WebAssembly,
run `npm test` to repeat the checks. They verify model SHA-256 digests and
exercise RNNoise and the large engine.

## Publish to GitHub Pages

From `web/`, with Git credentials for the repository and Playwright Chromium installed, run

```sh
npm run build
npm run test:comparison
npm run test:audio
npm run test:languages
npm run test:mixer
npm run test:scenes
npm run publish:pages
```

The last command publishes the contents of `dist/` including `.nojekyll`
to `origin/gh-pages` using a temporary Git index. It preserves existing
branch history and skips identical builds. Configure Pages once to deploy
from the root of this dedicated branch. The build runs locally and needs
no project Actions workflow.

If the repository moves to a different owner, point `origin` at the new
repository and configure the Pages deployment there. Set `VITE_REPOSITORY_URL`
and `VITE_SITE_URL` to the new public URLs before building or exporting the
tour. The application uses relative URLs for its own routes and assets.
Update the public Pages links in the root README and documentation after
the new site is available.

## How the worklet loads WebAssembly

| Generated directory | wasm-pack target | Used by |
| --- | --- | --- |
| `src/pkg/` | `web` | Main thread as an ES module |
| `src/pkg-worklet/` | `no-modules` | AudioWorklet processor |

The worklet has no `fetch`. The main thread compiles the module and
passes it to the worklet, which initializes it synchronously using the
generated glue. Neither generated directory is committed. Vite can
deduplicate the WebAssembly assets when their contents are identical.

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
