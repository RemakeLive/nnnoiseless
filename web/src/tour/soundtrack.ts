import { rate } from '../app/synthetic';
import { encodeWav } from '../app/download';
import { captionBreak, type Cue } from '../presentation/Timeline';
import { backgrounds, line, sequence, track, type Language, type Edition } from './editions';
import { decodeTake, splitReel } from '../presentation/recordings';
import { captionTracks, type CaptionSlot, type CaptionTracks } from './subtitles';
import { loadSoundDesign, mixScore } from './soundDesign';

export type Film = {
  cues: Cue[]; captionTracks: CaptionTracks; clips: Record<string, Float32Array>;
  duration: number; audio: Blob; lang: Language;
};

export async function prepareFilm(edition: Edition, lang: Language, signal: AbortSignal, music = true): Promise<Film> {
  const { cues, duration } = sequence(edition);
  const context = new OfflineAudioContext(1, 1, rate);
  const takes: Record<string, Float32Array> = {};
  const narration = cues.filter(cue => !track(cue.id) && cue.id !== 'noise');
  const [{ field, score }] = await Promise.all([
    loadSoundDesign(context, signal, cues.some(cue => cue.id === 'noise'), music),
    ...['listening', ...narration.map(cue => cue.id)].map(async id => {
      takes[id] = await decodeTake(context, lang, id, signal);
    }),
  ]);
  signal.throwIfAborted();
  const length = line('sample').seconds * rate;
  const clips = splitReel(takes.listening, length);
  const slots: CaptionSlot[] = [];
  const samples = new Float32Array(duration * rate);
  for (const { id, start, duration } of cues) {
    const target = samples.subarray(start * rate, (start + duration) * rate);
    if (id === 'noise') {
      backgrounds.forEach((scene, i) => {
        const clip = field!.subarray(i * rate, (i + 1) * rate);
        clips[scene] = clip;
        target.set(clip, i * rate);
        slots.push({ start: start + i, id: scene, part: 0 });
      });
      continue;
    }
    const name = track(id);
    const source = name ? clips[name] : takes[id];
    if (Math.abs(source.length - target.length) > 1) throw new Error('Duration mismatch for ' + id);
    target.set(source.subarray(0, target.length));
    const key = name ? 'sample' : id;
    const [first, second] = line(key)[lang].split('|');
    slots.push({ start, id: key, part: 0 });
    if (second) {
      let end = source.length;
      while (end > 0 && Math.abs(source[end - 1]) < .005) end--;
      const split = captionBreak(source.subarray(0, end), rate, first.length / (first.length + second.length));
      slots.push({ start: start + split, id: key, part: 1 });
    }
    if (!name) mixScore(target, score, start, id);
    for (let i = 0; i < target.length; i++) target[i] *= Math.min(1, i / 480, (target.length - 1 - i) / 480);
  }
  return { cues, captionTracks: captionTracks(slots), clips, lang, duration, audio: encodeWav({ samples, sampleRate: rate }) };
}
