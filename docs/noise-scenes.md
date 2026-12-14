# Proposed studio noise redesign

The [studio mixer](../web/src/app/scenes.ts) currently creates repeatable
48 kHz mono scenes from seeded noise, tones and decaying clicks. The same
source and noise are used when switching engines. Keep that property, the
clean option and the original transcript in every language. These listening
scenes are independent of the VoiceBank and room benchmarks.

## 1. Establish a baseline

Save the seed, scene, SNR, duration, gain and sample rate for each mixture.
Keep the current renderer available as a legacy preset for A/B review.
Export the clean, noise-only and mixed tracks for a small set of voices
covering short and long pauses. Measure achieved SNR, peak, clipping and
noise during pauses. Keep uploaded recordings untouched by default.

## 2. Replace the four backgrounds

Start with two contrasting takes per scene. Prefer original or CC0 recordings.
Track source URL, author, license, checksum, edit history and loop boundaries
for every clip. Reject identifiable speech, music, clipping and audible seams.

| Scene | What to change | What to listen for |
| --- | --- | --- |
| Fan | Blend a steady motor recording with broadband airflow and slow speed changes. Include both desk and laptop fans. | Hum and airflow remain audible between words without repetitive pitch jumps. |
| Keyboard | Sequence separate key-down, key-up, space and return recordings in seeded bursts with pauses. Vary level, timing and key choice. | Distinct mechanical impacts and short runs that overlap speech onsets. |
| Rain | Crossfade a long outdoor bed and scatter close drops on glass or a roof with slowly changing density. | A steady background with irregular transients and no repeated click pattern. |
| Traffic | Layer distant road noise with isolated vehicle passes, changes in distance and occasional braking. | Increasing and decreasing level, plausible spectral movement and quiet gaps. |
| Clean | Bypass the mixer and retain the exact decoded samples. | Speech damage and changes to quiet consonants are easy to hear. |

## 3. Make comparisons repeatable and fast

- Decode only the selected assets, resample once, cache decoded takes and
  cancel stale requests. Bundle the assets and attribution for static Pages.
  Offer the current procedural version as a clearly labeled fallback.
- Start with the existing +15, +6 and 0 dB presets. Add a fine SNR control and
  show the actual value. Define the reference using active speech windows
  measured on clean audio, with a documented threshold and silence guard.
  Scale the noise first, then apply identical peak protection to both stems.
- Use one deterministic timeline per scene and seed. Switching model or
  interface language must preserve the exact mixture and listening position.
  Add a new-take control and shareable voice, scene, SNR and seed parameters.

## 4. Validate before replacing the defaults

Render all 13 voices with the four backgrounds at all three levels (156
mixtures per seed) plus 13 clean controls. Check length, finite samples,
peak at or below 0.95 for mixed clips, SNR error within 0.2 dB on active
speech and bit-identical clean bypass. Include silence and sub-second inputs.
Use Playwright to check mobile playback, switching, cached requests,
download and unavailable assets. Run a randomized, level-matched listening
test across languages for realism, speech clarity and fatigue. Ship each
replacement when it improves realism without obscuring the comparison.
Try room reflections and café ambience as a separate follow-up.
