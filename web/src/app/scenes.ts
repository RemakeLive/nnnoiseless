import { syntheticNoise as legacyNoise } from './legacy';
import { rate, syntheticNoise } from './synthetic';

export { rate };

export const scenes = ['fan', 'typing', 'rain', 'traffic', 'clean'] as const;
export type Scene = typeof scenes[number];
export type Renderer = 'recorded' | 'synthetic' | 'legacy';
export const defaultSeed = 731;
export type MixOptions = { scene: Scene; seed: number; snr: number; renderer: Renderer };
export type Samples = Record<string, Float32Array>;

export function assets({ scene, seed, renderer }: MixOptions): string[] {
  if (renderer !== 'recorded') return [];
  switch (scene) {
    case 'fan': return [seed % 2 ? 'desk' : 'laptop'];
    case 'rain': return [seed % 2 ? 'shower' : 'window', 'drop', 'drip'];
    case 'typing': return ['key', 'switch', 'space', 'return'];
    case 'traffic': return ['road', seed % 2 ? 'pass' : 'engine', 'brake'];
    case 'clean': return [];
  }
}

// Equal-power loop. Resume past the overlap so neither end is played twice.
function bed(source: Float32Array, ms: number, start: number) {
  const fade = ms * 48;
  const period = source.length - fade;
  let phase = start * period;
  return (speed = 1) => {
    const i = Math.floor(phase);
    const f = phase - i;
    const sample = (at: number) => source[at] * (1 - f) + (source[at + 1] ?? source[fade]) * f;
    let v = sample(i + fade);
    if (i >= period - fade) {
      const j = i - (period - fade);
      const a = (j + f) / fade * Math.PI / 2;
      v = v * Math.cos(a) + sample(j) * Math.sin(a);
    }
    phase = (phase + speed) % period;
    return v;
  };
}

function recording(length: number, options: MixOptions, sounds: Samples) {
  let state = options.seed;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const noise = new Float32Array(length);
  const duration = length / rate;
  const odd = options.seed % 2;
  function add(sound: Float32Array, time: number, gain: number, speed = 1, ramp = 0) {
    const offset = Math.round(time * rate);
    for (let i = Math.max(0, -offset); i + offset < length && i * speed < sound.length - 1; i++) {
      const at = i * speed, k = Math.floor(at);
      const edge = ramp ? Math.min(1, at / ramp, (sound.length - 1 - at) / ramp) : 1;
      noise[offset + i] += edge * gain * (sound[k] + (sound[k + 1] - sound[k]) * (at - k));
    }
  }
  if (options.scene === 'fan') {
    const motor = bed(odd ? sounds.desk : sounds.laptop, 450, random());
    let airflow = 0;
    const freq = .65 + random() * .6;
    for (let i = 0; i < length; i++) {
      const wind = Math.sin(i / rate * freq);
      airflow += .09 * (random() - .5 - airflow);
      noise[i] = motor(1 + .016 * wind) * (1 + .08 * wind) + airflow * .12;
    }
  } else if (options.scene === 'typing') {
    // A very quiet room floor keeps short gaps from being digital silence.
    let floor = options.seed;
    for (let i = 0; i < length; i++) {
      floor = (Math.imul(floor, 22695477) + 1) >>> 0;
      noise[i] = (floor / 4294967296 - .5) * .001;
    }
    let at = .045;
    while (at < duration) {
      const count = 3 + Math.floor(random() * (odd ? 10 : 6));
      for (let j = 0; j < count && at < duration; j++) {
        const key = j === count - 1 ? (random() < .35 ? 'return' : 'space')
          : random() < (odd ? .75 : .25) ? 'key' : 'switch';
        const sample = sounds[key];
        const split = Math.floor(sample.length * .46);
        const pitch = .9 + .21 * random();
        const gain = .5 + .5 * random();
        // Fade the new cut edges for 2 ms so varying the release adds no click.
        add(sample.subarray(0, split), at, gain, pitch, rate * .002);
        add(sample.subarray(split), at + .032 + random() * .054, gain * .86, pitch, rate * .002);
        at += (odd ? .076 : .11) + .096 * random();
      }
      at += .19 + .48 * random();
    }
  } else if (options.scene === 'rain') {
    const rain = bed(odd ? sounds.shower : sounds.window, 600, random());
    for (let i = 0; i < length; i++) noise[i] = rain() * (.88 + .12 * Math.sin(i / rate * 1.5));
    for (let t = random() * .2; t < duration; t += (.07 + random() * .28) * (1 + .5 * Math.sin(t))) {
      add(random() < .5 ? sounds.drip : sounds.drop, t, (odd ? .32 : .65) * (.35 + random()), .75 + random() * .55);
    }
  } else if (options.scene === 'traffic') {
    const road = bed(sounds.road, 650, random());
    for (let i = 0; i < length; i++) noise[i] = road() * .42;
    for (let t = -.72 + random() * .8; t < duration; t += (odd ? 3.4 : 6) + random() * 1.6) {
      add(odd ? sounds.pass : sounds.engine, t, .69 + random() * .25, .9 + .2 * random());
      if (random() < .5) add(sounds.brake, t + (odd ? 2.45 : 4.9), .21, .87 + random() * .2);
    }
  }
  return noise;
}

// Active speech is defined on the clean signal, independent of noise and gain.
// Use 20 ms windows within 35 dB of the loudest, with a -70 dBFS floor.
export function measure(speech: Float32Array, noise: Float32Array) {
  const frames = [];
  const hop = rate / 50;
  let peak = 0;
  for (let start = 0; start < speech.length; start += hop) {
    let voice = 0, background = 0;
    const end = Math.min(speech.length, start + hop);
    for (let i = start; i < end; i++) {
      voice += speech[i] ** 2;
      background += noise[i] ** 2;
    }
    const power = voice / (end - start);
    peak = Math.max(peak, power);
    frames.push({ voice, background, power, size: end - start });
  }
  const threshold = Math.max(1e-7, peak * 10 ** -3.5);
  let voice = 0, background = 0, quiet = 0, n = 0;
  for (const frame of frames) {
    if (frame.power >= threshold) {
      voice += frame.voice;
      background += frame.background;
    } else {
      quiet += frame.background;
      n += frame.size;
    }
  }
  return { voice, background, pauseRms: n ? Math.sqrt(quiet / n) : null };
}

export function renderScene(speech: Float32Array, options: MixOptions, sounds: Samples) {
  const { scene, seed, snr, renderer } = options;
  const clean = { samples: speech, noise: null, gain: 1, noiseGain: 0, achieved: null, peak: 0 };
  if (scene === 'clean' || !speech.length) return clean;
  const legacy = renderer === 'legacy';
  const noise = renderer === 'recorded' ? recording(speech.length, options, sounds)
    : (legacy ? legacyNoise : syntheticNoise)(scene, speech.length, seed);
  const active = measure(speech, noise);
  if (!active.voice || !active.background) return clean;
  const energy = (x: Float32Array) => x.reduce((sum, v) => sum + v * v, 0);
  const ratio = legacy ? energy(speech) / energy(noise) : active.voice / active.background;
  const noiseGain = Math.sqrt(ratio) * 10 ** (-snr / 20);
  const samples = new Float32Array(speech.length);
  let peak = 0, soloPeak = 0;
  for (let i = 0; i < samples.length; i++) {
    const background = noise[i] * noiseGain;
    samples[i] = speech[i] + background;
    peak = Math.max(peak, Math.abs(samples[i]));
    soloPeak = Math.max(soloPeak, Math.abs(background));
  }
  // A speech transient can cancel a peak that is audible in Noise only.
  const loudest = legacy ? peak : Math.max(peak, soloPeak);
  const gain = loudest > .95 ? .95 / loudest : 1;
  for (let i = 0; i < samples.length; i++) {
    samples[i] *= gain;
    noise[i] *= noiseGain * gain;
  }
  const achieved = 10 * Math.log10(active.voice / (active.background * noiseGain ** 2));
  return { samples, noise, gain, noiseGain, achieved, peak: peak * gain };
}
