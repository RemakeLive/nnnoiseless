import { rate } from '../app/synthetic';
import { line } from './editions';

// Music follows the film clock across adjacent cuts. The caller passes only
// narration samples so the listening comparisons stay completely isolated.
export function mixScore(target: Float32Array, score: Float32Array | undefined, start: number, id: string) {
  if (!score) return;
  const end = id === 'end' || id === 'shortEnd';
  const offset = Math.round((start - line('before').seconds) * rate);
  let envelope = 0;
  for (let i = 0; i < target.length; i++) {
    const level = Math.abs(target[i]);
    envelope += (level - envelope) * (level > envelope ? .002 : .0001);
    const duck = 1 - .48 * Math.min(1, envelope / .065);
    const fade = Math.min(1, (target.length - 1 - i) / ((end ? .85 : .075) * rate), i / (.04 * rate));
    target[i] += score[(offset + i + score.length) % score.length] * duck * fade * (end ? .19 : .14);
  }
}
