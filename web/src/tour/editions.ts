import { timeline } from '../presentation/Timeline';
import script from './script.json';
import tracks from './tracks.json';

export type Language = 'es' | 'en';
export const editions = ['main', 'short', 'reel', 'tech', 'loop', 'samples'] as const;
export type Edition = typeof editions[number];
export const rates = [.85, 1, 1.15, 1.25, 1.5];
export const backgrounds = ['fan', 'typing', 'rain', 'traffic'] as const;
export const line = (id: string) => script.find(cue => cue.id === id)!;
export const track = (id: string) => id === 'before' ? 'tono9'
  : id.startsWith('hear-') ? id.slice(5) : '';
export function sequence(edition: Edition) {
  const open = ['before', 'size', 'hook'];
  const finish = ['demo', 'end'];
  const tech = edition === 'tech';
  const extra = (...ids: string[]) => tech ? ids : [];
  const models = tech ? tracks.slice(1) : ['tiny', 'small', 'inworld'];
  let ids: string[];
  if (edition === 'samples') ids = tracks.slice(1).map(name => 'hear-' + name);
  else if (edition === 'reel') ids = [...open, 'tono9', 'room', 'shortEnd'];
  else if (edition === 'short') ids = [...open, 'study', 'tono9', 'mix', 'small', 'room', 'local', 'shortEnd'];
  else ids = [...open, 'study', ...extra('method', 'metric', 'map'), 'tono9', 'mix', ...extra('small', 'compact', 'paired'),
    ...models.map(id => 'hear-' + id), ...extra('v9', 'sala', 'clean'), 'echo', 'room', ...extra('quality'),
    ...extra('dry', 'isolator'), 'local', 'platform', ...extra('speed', 'latency', 'memory', 'caveat', 'choice'), ...finish];
  return timeline(ids, id => id.startsWith('hear-') ? 2.5 : line(id).seconds);
}

// Times are relative to each scene. Once all motion has settled only the
// caption changes, which the exporter includes separately in its cache key.
export function frameKey({ id }: { id: string }, time: number) {
  if (track(id)) return time.toFixed(6);
  const motion: Record<string, number> = { size: 2.3, local: 3.8, hook: 1.45, demo: 2.6, tono9: 2.4, map: 1.2, method: 1.1,
    speed: 1.2, end: 1.2, shortEnd: 1.2 };
  return Math.min(time, motion[id] ?? .95).toFixed(6);
}
