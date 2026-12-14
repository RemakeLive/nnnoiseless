# Studio noise scenes

[Try rain with Spanish speech](https://nglmercer.github.io/nnnoiseless/?lang=es&voice=es-mx&scene=rain&snr=6&seed=732&mix=recorded).
Press **Noise only** to hear the background. Use **Original** and **Denoised**
(Alt+A and Alt+B) to compare the same passage. **New take** changes the
background while keeping the voice, listening position and SNR target.
**Copy mix link** includes the voice, scene, seed, target SNR, renderer,
engine and interface language. It excludes local files and custom engine
settings. Changing the engine or interface language keeps the input mixture.

## Recordings and synthesis

The [mixer](../web/src/app/scenes.ts) works on mono audio at 48 kHz.
The default seed is 731. Odd and even seeds alternate takes, with variations
in speed, timing, level and starting position derived from the seed.

| Scene | Sound design |
| --- | --- |
| Fan | Desk fan or laptop fan, filtered airflow and slow changes in motor speed. |
| Keyboard | Two switches, space and return. Short runs vary in cadence and pressure. Key releases are timed separately with 2 ms fades at the cuts. |
| Rain | Outdoor rain or rain on a roof, with individual drops on glass. The density of close drops varies over time. |
| Traffic | Distant road ambience, two different passing vehicles and occasional brakes. |
| Clean | Returns the exact decoded speech and skips all noise downloads. |

The studio fetches only the selected assets, caches decoded samples in memory
and cancels obsolete requests. Long recordings loop with equal-power fades.
**Use synthetic** selects the [original generator](../web/src/app/legacy.ts).
If a recording fails, the studio labels the fallback and offers a retry.
Opening a local file bypasses the scene mixer entirely. The model benchmarks
use their own inputs and remain independent of these listening examples.

The [recording manifest](../web/public/noise/credits.json) lists 13
[Freesound](https://freesound.org/) sources under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/),
with author, source and download URLs, checksums, edits, frames and overlap
lengths for 14 bundled FLAC clips. The browser makes no requests to Freesound.
To rebuild them from the repository root with curl, ffmpeg, NumPy, SciPy and
SoundFile, run `python3 scripts/prepare-scenes.py`. An optional directory
argument keeps downloaded sources for future runs. Review changed hashes
before replacing a recording.

## Level calibration

The presets target +15, +6 and 0 dB. Fine adjustment covers −6 to +24 dB
in 0.5 dB steps. For recorded scenes, divide the clean voice into consecutive
20 ms windows. A window is active if its power is within 35 dB of the
loudest window and at least −70 dBFS. Sum the speech and noise energies
in those same windows. Scale the noise by
`sqrt(speechEnergy / noiseEnergy) * 10 ** (-targetDb / 20)`.
If either active energy is zero, return the original speech. Limit the mixed
peak to 0.95 by applying the same gain to both stems.

The synthetic baseline keeps its original whole-clip calibration, including
pauses. **Measured SNR** uses active speech in both modes, so a synthetic
mix may differ from its target. Lower SNR means a louder background.

## Reproduce the checks

After [building the web demo](../web/README.md), run from `web/` with
Playwright Chromium installed.

```sh
npm run test:mixer
npm run test:scenes -- /tmp/nnnoiseless-scenes
python3 -m http.server 5179 --bind 127.0.0.1 --directory /tmp/nnnoiseless-scenes/blind
```

The optional output directory contains `measurements.json` with seed, scene,
renderer, target and measured SNR, both gains, duration, rate, peak, clipped
sample count and noise RMS in pauses. It also contains dry, background and
mixed WAVs for English (US), Spanish (Mexico) and Japanese at seed 731 and
+6 dB. Omit the directory for a regression check without writing files.

The Chromium run covered 13 voices × four scenes × three presets. Seeds
731 and 732 yielded 312 recorded mixtures, with another 156 synthetic
baselines and 13 bit-identical clean controls. All mixed peaks were at or
below 0.95 with zero clipped samples. Worst recorded active SNR error was
below 0.001 dB against a 0.2 dB tolerance. Tests also cover the silence
guard, sub-second clips, repeatability, stem sums, timeline consistency,
switching, caching, fallback, cancellation and WAV download.

| Scene | Noise RMS during pauses at +6 dB, both recorded takes | Largest baseline active SNR deviation |
| --- | ---: | ---: |
| Fan | 0.0536–0.0825 | 2.48 dB |
| Keyboard | 0.0246–0.0565 | 3.18 dB |
| Rain | 0.0501–0.0763 | 2.39 dB |
| Traffic | 0.0385–0.0932 | 3.31 dB |

## Blind listening

Serve only `blind/` so the answer key stays private. Open
[the listening page](http://127.0.0.1:5179/) to compare 12 randomized
pairs at +6 dB active SNR and matched overall RMS. Switch A/B mid-phrase,
seek, vote after any fragment, go back or skip. The page keeps responses
in the current tab's session storage. Use `?pair=9` to start at a specific
pair. The local player reads these fixed-format PCM16 fixtures directly.

Each result group represents realism, intelligibility and lower fatigue in
that order. A and B indicate preference, I indicates a tie and `---` means
skipped. In `key.json`, `a: 1` assigns the recorded take to A, and
`a: 0` assigns it to B. Regenerating the directory creates a new order.

The first listener approved most new sounds after eight pairs across all
four scenes. Firefox failed to decode pair nine in the initial player.
This was qualitative feedback only. There are no complete preference scores
or per-scene win rates. The revised player was checked in Firefox and
Chromium. Future comparisons should assess realism, clarity and fatigue
per scene before extending the library to room reflections and café ambience.
