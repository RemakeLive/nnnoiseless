import { timeline } from '../presentation/Timeline';
import script from './script.json';
import tracks from './tracks.json';

export type Language = 'es' | 'en';
export const editions = ['main', 'short', 'reel', 'tech', 'loop'] as const;
export type Edition = typeof editions[number];
export const rates = [.85, 1, 1.15, 1.25, 1.5];
export const backgrounds = ['fan', 'typing', 'rain', 'traffic'] as const;
export const line = (id: string) => script.find(cue => cue.id === id)!;
export const track = (id: string) => id === 'before' ? 'original' : id === 'after' ? 'tono9'
  : id.startsWith('hear-') ? id.slice(5) : '';
export function sequence(edition: Edition) {
  const open = ['before', 'after', 'size', 'hook'];
  const finish = ['noise', 'demo', 'end'];
  const tech = edition === 'tech';
  const extra = (...ids: string[]) => tech ? ids : [];
  const models = tech ? tracks.slice(1) : ['tiny', 'small', 'inworld'];
  let ids: string[];
  if (edition === 'reel') ids = [...open, 'tono9', 'room', 'shortEnd'];
  else if (edition === 'short') ids = [...open, 'study', 'tono9', 'mix', 'small', 'room', 'local', 'noise', 'shortEnd'];
  else ids = [...open, 'study', ...extra('method', 'metric', 'map'), 'tono9', 'mix', ...extra('small', 'compact', 'paired', 'listen'),
    ...models.map(id => 'hear-' + id), ...extra('v9', 'sala', 'clean'), 'echo', 'room', ...extra('quality'),
    ...extra('dry', 'isolator'), 'local', 'platform', ...extra('speed', 'latency', 'memory', 'caveat', 'choice'), ...finish];
  return timeline(ids, id => id === 'noise' ? backgrounds.length : line(track(id) ? 'sample' : id).seconds);
}

// Times are relative to each scene. Once all motion has settled only the
// caption changes, which the exporter includes separately in its cache key.
export function frameKey({ id }: { id: string }, time: number) {
  if (track(id)) return time.toFixed(6);
  if (id === 'noise' && time >= .35) return 'bed-' + Math.floor(time);
  const motion: Record<string, number> = { size: 2.3, local: 3.8, hook: 1.45, demo: 2.6, tono9: 2.4, map: 1.2, method: 1.1,
    speed: 1.2, listen: 1.2, end: 1.2, shortEnd: 1.2 };
  return Math.min(time, motion[id] ?? .95).toFixed(6);
}
