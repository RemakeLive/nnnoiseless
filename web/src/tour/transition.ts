import { rate } from '../app/synthetic';

// The opening has a pause between questions. Model demos switch mid-sentence.
export const opening = { center: 2.16, fade: .48 };
export const demo = { center: .85, fade: .18 };

export function filteredMix(seconds: number, timing = demo) {
  const phase = Math.max(0, Math.min(1, (seconds - timing.center) / timing.fade + .5));
  return (1 - Math.cos(Math.PI * phase)) / 2;
}

export function transition(original: Float32Array, filtered: Float32Array, timing = demo) {
  if (original.length !== filtered.length) throw Error('Unaligned filter output');
  const output = new Float32Array(original.length);
  for (let i = 0; i < output.length; i++) {
    const mix = filteredMix(i / rate, timing);
    output[i] = original[i] * (1 - mix) + filtered[i] * mix;
  }
  return output;
}
