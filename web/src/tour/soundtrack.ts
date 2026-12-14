import init, { denoiseBuffer } from '../pkg/nnnoiseless.js';
import { renderScene, rate } from '../app/scenes';
import { encodeWav } from '../app/download';
import script from './script.json';

export const order = ['hook', 'before', 'after', 'question', 'study', 'map', 'small', 'tono9', 'isolator', 'end'] as const;
export type SceneId = typeof order[number];
export type Cue = { id: SceneId; text: string; start: number; duration: number };
export type Caption = { start: number; text: string };
export type Film = { cues: Cue[]; captions: Caption[]; before: Float32Array; after: Float32Array; duration: number; audio: Blob };

async function take(id: string, signal: AbortSignal) {
  const response = await fetch(new URL('tour/' + id + '.wav', document.baseURI), { signal });
  if (!response.ok) throw new Error(id);
  const context = new OfflineAudioContext(1, 1, rate);
  return (await context.decodeAudioData(await response.arrayBuffer())).getChannelData(0);
}

// Original two-note cue. Keep the whole listening test free of music.
function chime(track: Float32Array, offset: number, pitch: number) {
  for (let i = 0; i < rate * 1.25 && offset + i < track.length; i++) {
    const t = i / rate;
    const a = Math.min(1, t * 85) * Math.exp(-5 * t);
    const phase = 2 * Math.PI * pitch * t;
    track[offset + i] += .044 * a * (Math.sin(phase) + .25 * Math.sin(2.01 * phase));
  }
}

export async function prepareFilm(signal: AbortSignal): Promise<Film> {
  const takes = new Map<string, Float32Array>();
  await Promise.all([init(), ...script.map(async ({ id }) => takes.set(id, await take(id, signal)))]);
  signal.throwIfAborted();
  const before = renderScene(takes.get('sample')!, {
    scene: 'fan', renderer: 'synthetic', snr: 6, seed: 731,
  }, {}).samples;
  const after = denoiseBuffer(before, rate, 0, 0, 0);
  takes.set('before', before);
  takes.set('after', after);

  // Sample counts are the source of truth for playback, seeking and offline capture.
  let length = 0;
  const captions: Caption[] = [];
  const cues = order.map(id => {
    const line = script.find(line => line.id === (id === 'before' || id === 'after' ? 'sample' : id))!;
    const start = length / rate;
    const { text } = line;
    const words = text.split(' ');
    const cuts = [[0, 0], ...line.breaks ?? []];
    cuts.forEach(([word, seconds], i) => {
      const caption = words.slice(word, cuts[i + 1]?.[0]).join(' ')
        .replace('R N Noise', 'RNNoise').replace('Tono nine', 'tono9').replace('four hundred and thirty one', '431');
      captions.push({ start: start + seconds, text: caption });
    });
    const samples = takes.get(id)!;
    length += samples.length;
    return { id, text, start, duration: samples.length / rate };
  });
  length += rate; // Hold the end card after the final word.
  const samples = new Float32Array(length);
  const pitches = [392, 0, 0, 330, 392, 440, 494, 587, 440, 392];
  for (const [index, cue] of cues.entries()) {
    const source = takes.get(cue.id)!;
    const start = Math.round(cue.start * rate);
    for (let i = 0; i < source.length; i++) {
      // Identical gain and short ramps on both sides of the A/B cut.
      samples[start + i] = source[i] * Math.min(1, i / 480, (source.length - 1 - i) / 480);
    }
    if (pitches[index]) {
      chime(samples, start, pitches[index]);
      chime(samples, start + 7200, pitches[index] * 1.5);
    }
  }
  chime(samples, length - rate, 784);
  return { cues, captions, before, after, duration: length / rate, audio: encodeWav({ samples, sampleRate: rate }) };
}
