import { rate } from '../app/synthetic';
import { encodeWav } from '../app/download';
import { captionBreak, type Cue } from '../presentation/Timeline';
import { line, sequence, track, type Language, type Edition } from './editions';
import { decodeTake } from '../presentation/recordings';
import { captionTracks, type CaptionSlot, type CaptionTracks } from './subtitles';
import { transition, opening, demo } from './transition';
import { mixScore } from './soundDesign';

export type Film = {
  cues: Cue[]; captionTracks: CaptionTracks; clips: Record<string, Float32Array>;
  duration: number; audio: Blob; lang: Language;
};

export async function prepareFilm(edition: Edition, lang: Language, signal: AbortSignal, music = true): Promise<Film> {
  const { cues, duration } = sequence(edition);
  const context = new OfflineAudioContext(1, 1, rate);
  const takes: Record<string, Float32Array> = {};
  const [score] = await Promise.all([
    music && edition !== 'samples' ? decodeTake(context, 'design', 'score', signal) : undefined,
    ...cues.map(async ({ id }) => {
      const file = id.startsWith('hear-') ? track(id) : id;
      takes[id] = await decodeTake(context, lang, track(id) ? 'examples/' + file : file, signal);
    }),
  ]);
  signal.throwIfAborted();
  const clips: Record<string, Float32Array> = {};
  const slots: CaptionSlot[] = [];
  const samples = new Float32Array(duration * rate);
  for (const { id, start, duration } of cues) {
    const target = samples.subarray(start * rate, (start + duration) * rate);
    const name = track(id);
    if (name) {
      const pair = takes[id];
      if (pair.length !== 2 * target.length) throw Error('Invalid sample pair for ' + id);
      const original = pair.subarray(0, target.length);
      const filtered = pair.subarray(target.length);
      if (id === 'before') {
        clips.original = original;
        clips[name] = filtered;
      }
      clips[id] = transition(original, filtered, id === 'before' ? opening : demo);
    }
    const source = name ? clips[id] : takes[id];
    if (Math.abs(source.length - target.length) > 1) throw new Error('Duration mismatch for ' + id);
    target.set(source.subarray(0, target.length));
    const [first, second] = id.startsWith('hear-') ? [] : line(id)[lang].split('|');
    slots.push({ start, id, part: 0 });
    if (second) {
      let end = source.length;
      while (end > 0 && Math.abs(source[end - 1]) < .005) end--;
      const split = id === 'before' ? opening.center : captionBreak(source.subarray(0, end), rate, first.length / (first.length + second.length));
      slots.push({ start: start + split, id, part: 1 });
    }
    if (!name) mixScore(target, score, start, id);
    const attack = id === 'before' ? .1 * rate : 480;
    for (let i = 0; i < target.length; i++) target[i] *= Math.min(1, i / attack, (target.length - 1 - i) / 480);
  }
  return { cues, captionTracks: captionTracks(slots), clips, lang, duration, audio: encodeWav({ samples, sampleRate: rate }) };
}
