// Reuse the same clean speech and noise sequence across A/B tests. The sample
// decoder resamples all inputs to 48 kHz before this step.
export const scenes = {
  fan: 'Fan',
  typing: 'Keyboard',
  rain: 'Rain',
  traffic: 'Traffic',
  clean: 'Clean',
};

export type Scene = keyof typeof scenes;
const rate = 48000;
const tau = 2 * Math.PI;

function background(scene: Scene, length: number) {
  const noise = new Float32Array(length);
  let seed = 731;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  let low = 0, mid = 0;
  for (let i = 0; i < length; i++) {
    const t = i / rate;
    const white = 2 * random() - 1;
    low += .025 * (white - low);
    mid += .35 * (white - mid);
    switch (scene) {
      case 'fan':
        noise[i] = low + .32 * mid + .12 * Math.sin(tau * 120 * t) + .035 * Math.sin(tau * 240 * t);
        break;
      case 'traffic': {
        // Two passing vehicles with changing motor pitch and tire hiss.
        const distance = (t % 3.8) - 1.9;
        const gain = 1 / (1 + 3 * distance * distance);
        const engine = Math.sin(tau * (94 * t - 5 * distance * distance));
        noise[i] = (.35 + gain) * low + gain * (.084 * engine + .22 * mid);
        break;
      }
      case 'rain':
        noise[i] = .27 * mid + .13 * white;
        break;
      case 'typing':
        noise[i] = .04 * low;
        break;
    }
  }
  // Short, independently pitched impacts over the background.
  if (scene === 'typing' || scene === 'rain') {
    const rain = scene === 'rain';
    const interval = rain ? .008 : .17;
    let at = Math.floor(rate * interval);
    while (at < length) {
      const frequency = rain ? 1100 + random() * 3600 : 350 + random() * 900;
      const amplitude = .35 + .65 * random();
      const decay = rain ? .002 : .006;
      for (let j = 0; j < decay * 6 * rate && at + j < length; j++) {
        const t = j / rate;
        const click = Math.sin(tau * frequency * t) + (rain ? .2 : .8) * (2 * random() - 1);
        noise[at + j] += amplitude * Math.exp(-t / decay) * click;
      }
      at += Math.round(rate * interval * (.35 + 1.6 * random()));
    }
  }
  return noise;
}

export function mixScene(speech: Float32Array, scene: Scene, snr: number) {
  if (scene === 'clean') return speech;
  const result = background(scene, speech.length);
  const power = (samples: Float32Array) => samples.reduce((sum, x) => sum + x * x, 0);
  const gain = Math.sqrt(power(speech) / power(result)) * 10 ** (-snr / 20);
  let peak = 0;
  for (let i = 0; i < result.length; i++) {
    result[i] = speech[i] + result[i] * gain;
    peak = Math.max(peak, Math.abs(result[i]));
  }
  // Shared gain avoids clipping without changing the requested noise ratio.
  if (peak > .95) {
    for (let i = 0; i < result.length; i++) result[i] *= .95 / peak;
  }
  return result;
}
