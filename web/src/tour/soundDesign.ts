import { rate } from '../app/synthetic';
import { decodeTake } from '../presentation/recordings';
import { backgrounds } from './editions';

export async function loadSoundDesign(context: OfflineAudioContext, signal: AbortSignal, ambience: boolean, music: boolean) {
  const [field, score] = await Promise.all([
    ambience ? decodeTake(context, 'design', 'ambience', signal) : undefined,
    music ? decodeTake(context, 'design', 'score', signal) : undefined,
  ]);
  if (field && field.length !== rate * backgrounds.length) throw Error('Invalid field recording reel');
  return { field, score };
}

// Music follows the film clock across adjacent cuts. The caller passes only
// narration samples so the listening comparisons stay completely isolated.
export function mixScore(target: Float32Array, score: Float32Array | undefined, start: number, id: string) {
  if (!score) return;
  const end = id === 'end' || id === 'shortEnd';
  const offset = Math.round((start - 4) * rate);
  let envelope = 0;
  for (let i = 0; i < target.length; i++) {
    const level = Math.abs(target[i]);
    envelope += (level - envelope) * (level > envelope ? .002 : .0001);
    const duck = 1 - .48 * Math.min(1, envelope / .065);
    const fade = Math.min(1, (target.length - 1 - i) / ((end ? .85 : .075) * rate), i / (.04 * rate));
    target[i] += score[(offset + i + score.length) % score.length] * duck * fade * (end ? .19 : .14);
  }
}
