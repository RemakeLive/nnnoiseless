# Studio noise scenes

[Try rain with Spanish speech](https://remakelive.github.io/nnnoiseless/?lang=es&voice=es-mx&scene=rain&snr=6&seed=732&mix=recorded).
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

| Scene | Recording mix |
| --- | --- |
| Fan | Desk fan or laptop fan with the recorded motor and airflow intact. |
| Keyboard | Two switches, space and return. Short runs vary in cadence and pressure. Key releases are timed separately with 2 ms fades at the cuts. |
| Rain | Outdoor rain or rain on a roof, with individual drops on glass. The density of close drops varies over time. |
| Traffic | Distant road ambience, two different passing vehicles and occasional brakes. |
| Clean | Returns the exact decoded speech and skips all noise downloads. |

The studio fetches only the selected assets, caches decoded samples in memory
and cancels obsolete requests. Long recordings loop with equal-power fades.
**Use synthetic** (`mix=synthetic`) runs the [procedural generator](../web/src/app/synthetic.ts)
without fetching noise samples. If a recording fails, the studio uses this
generator, labels the fallback and offers a retry.
Opening a local file bypasses the scene mixer entirely. The model benchmarks
use their own inputs and remain independent of these listening examples.

The synthetic scenes use separate seeded random streams for timing,
modulation and each overlapping event. A shorter clip keeps the same events
at the same times. The final gains depend on the speech and duration.

| Scene | Odd seeds | Even seeds |
| --- | --- | --- |
| Fan | Desk fan with shaft and blade harmonics, cabinet rattle and drifting motor speed | Laptop fan with faster rotation, higher blade tone and broader airflow |
| Keyboard | Tactile keys in fast runs with a heavier last key | Brighter switches, longer key travel and more pauses |
| Rain | Outdoor shower with scattered splashes over a varying wash | Rain on a roof with deeper impacts and brighter patter |
| Traffic | Fast passes with tire noise changing as the car goes by | Slower vehicles with a longer engine swell and lower pitch |

The keyboard models the switch click, impact and release separately, with
short reflections from the desk. Both
traffic profiles vary the time between vehicles, move the pitch smoothly
through each pass and occasionally add a short brake sound.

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
in 0.5 dB steps. For both renderers, divide the clean voice into consecutive
20 ms windows. A window is active if its power is within 35 dB of the
loudest window and at least −70 dBFS. Sum the speech and noise energies
in those same windows. Scale the noise by
`sqrt(speechEnergy / noiseEnergy) * 10 ** (-targetDb / 20)`.
If either active energy is zero, return the original speech. Limit both the
mix and **Noise only** to a peak of 0.95 by applying the same gain to both
stems. Speech can cancel a peak that would otherwise clip during solo playback.

Lower SNR means a louder background. Existing `mix=legacy` links still use
the [original generator](../web/src/app/legacy.ts) and its whole-clip
calibration, including pauses. Only these mixes can have a **Measured SNR**
that differs from the target.

## Reproduce the checks

After [building the web demo](../web/README.md), run from `web/` with
Playwright Chromium installed. The acoustic comparison also needs NumPy.

```sh
npm run test:mixer
npm run test:scenes -- /tmp/nnnoiseless-scenes
python3 ../scripts/compare-scenes.py /tmp/nnnoiseless-scenes
python3 -m http.server 5179 --bind 127.0.0.1 --directory /tmp/nnnoiseless-scenes/blind
```

The optional output directory contains `measurements.json` with seed, scene,
renderer, target and measured SNR, both gains, duration, rate, peak, clipped
sample count and noise RMS in pauses. It also contains dry, background and
mixed WAVs for English (US), Spanish (Mexico) and Japanese at seed 731 and
+6 dB. Omit the directory for a regression check without writing files.

The original Chromium run covered the initial 13 voices × four scenes × three presets. Seeds
731 and 732 yielded 312 recorded and 312 synthetic mixtures, with another
156 legacy baselines and 13 bit-identical clean controls. All mixed peaks
were at or below 0.95 with zero clipped samples. Worst active SNR error
was below 0.001 dB for both current renderers. Tests also cover the silence
guard, sub-second clips, repeatability, stem sums, timeline consistency,
switching, caching, fallback, cancellation and WAV download.

| Scene | Noise RMS during pauses at +6 dB, both recorded takes | Largest baseline active SNR deviation |
| --- | ---: | ---: |
| Fan | 0.0530–0.0794 | 2.48 dB |
| Keyboard | 0.0246–0.0565 | 3.18 dB |
| Rain | 0.0501–0.0763 | 2.39 dB |
| Traffic | 0.0385–0.0932 | 3.31 dB |

## Acoustic comparison

The [comparison script](../scripts/compare-scenes.py) reads 96 eight-second
noise-only WAVs from `probes/`. It compares both generators to the studio's
field recording mix for the same scene and seed. Each row averages the
absolute differences over eight seeds, four per profile. All values are
in dB, with the original generator first and the new generator second.
Smaller differences indicate a closer match.

| Scene | Octave-band energy | Short-term levels | Peak to RMS |
| --- | ---: | ---: | ---: |
| Fan | 6.82 → 0.67 | 0.22 → 0.16 | 1.94 → 0.51 |
| Keyboard | 6.27 → 0.99 | 8.74 → 2.24 | 0.81 → 0.21 |
| Rain | 6.17 → 0.73 | 0.60 → 0.26 | 2.14 → 1.36 |
| Traffic | 5.88 → 1.47 | 1.09 → 0.64 | 3.21 → 0.87 |

For a comparison with the immediately preceding synthetic renderer, use
the same recorded references for both, including the unmodified fan.
Mean band error across the four scenes fell from 1.22 to 0.97 dB. The
legacy generator in the table predates both versions.

The script normalizes each stem to unit RMS. It measures energy in nine
octaves from 31.25 Hz to 16 kHz using 8192-sample Hann windows with 50%
overlap. It compares the 10th, 50th and 90th percentiles of window power
at 20 and 250 ms, plus the ratio of peak amplitude to RMS. The regression
check requires each mean error below 3 dB and improvement over the original
in both band energy and short-term levels. These are project tolerances.
The recordings guided the tuning, and the numbers measure similarity to
these examples. Listener preference still needs a blind test.

## Blind listening

Serve only `blind/` so the answer key stays private. Open
[the listening page](http://127.0.0.1:5179/) to compare 12 randomized
pairs of new synthetic and recorded scenes at +6 dB active SNR and matched
overall RMS. English and Spanish use seed 731 and Japanese uses 732.
Use **Solo ambiente** to hear the matched backgrounds without speech.
Switch A/B mid-phrase, seek, vote after any fragment, go back or skip.
The page keeps responses in the current tab's session storage.
Use `?pair=9` to start at a specific pair. The local player reads these
fixed-format PCM16 fixtures directly.

Each result group represents realism, intelligibility and lower fatigue in
that order. A and B indicate preference, I indicates a tie and `---` means
skipped. In `key.json`, `a: 1` assigns the recorded take to A, and
`a: 0` assigns it to B. Regenerating the directory creates a new order.

Earlier listener feedback covered eight pairs with the original generator
before a Firefox playback failure. It does not rate the current generator.
