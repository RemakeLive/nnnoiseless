import { hasIsolator } from '../app/isolator';
import { formatNumber } from '../i18n';
import published from './students.json';
import studio from './studio.json';
import timing from './isolator.json';

export type Platform = 'rust' | 'wasm' | 'reference';
type Row = typeof published[number];
// Rooms measurements may be unreported for comparison-only entries even when
// every published row happens to have them, so nullability stays explicit.
type RoomsKeys = 'tail' | 'pause' | 'sig' | 'ovrl' | 'clean' | 'clip';
export type Model = Omit<Row, RoomsKeys> & Record<RoomsKeys, number | null> & {
  comparisonOnly?: boolean;
  narrow?: number;
  wins?: number[];
  ms?: number;
  mib?: number;
};

const metadata = [
  ...published,
  { name: 'Hush', params: '~1.8M', latency: 20 },
  { name: 'dry', params: '516K', latency: 21 },
];
const colors = ['#ee385e', '#8a51cb', '#008b7e', '#1463e3', '#dd6e05', '#39914e',
  '#526ab5', '#a34281', '#25232c', '#535454', '#008ac2', '#91602a'];
export const color = (model: Model) => colors[metadata.findIndex(row => row.name === model.name)];
export const localReference = new Set(published.filter(m => m.quality === null).map(m => m.name));
const wins = new Map(Object.entries(studio.wins));
const sizes = new Map(Object.entries(studio.mb));
const quality = new Map(Object.entries(studio.quality));
const narrow = new Map(Object.entries(studio.narrow));
const rooms = new Map(Object.entries(studio.rooms));

function measured(platform: 'rust' | 'wasm'): Model[] {
  const timings = new Map(Object.entries(studio[platform]));
  return metadata
    .filter(m => m.name !== 'Voice Isolator' && rooms.has(m.name) && timings.has(m.name))
    .map(m => ({
      ...m, ...rooms.get(m.name)!, ...timings.get(m.name)!,
      wins: wins.get(m.name), mb: sizes.get(m.name)!, quality: quality.get(m.name)!, narrow: narrow.get(m.name)!,
    }));
}

export const datasets: Record<Platform, Model[]> = {
  rust: measured('rust'),
  wasm: measured('wasm'),
  reference: published.map(m => ({ ...m, quality: m.quality ?? quality.get(m.name)! })),
};

// Separate overlay. Only throughput and memory were measured here. Its
// published quality does not enter the Rust or WebAssembly Pareto ranking.
const teacher = published.find(m => m.name === 'Voice Isolator')!;
export const localIsolator: Model = {
  name: teacher.name, params: teacher.params, latency: teacher.latency, quality: teacher.quality,
  mb: timing.bytes / 1e6, ms: timing.medianMs, mib: timing.peakKiB / 1024,
  speed: timing.frames * 1000 / timing.rate / timing.medianMs,
  tail: null, pause: null, sig: null, ovrl: null, clean: null, clip: null,
  comparisonOnly: true,
};

export function modelSize({ mb }: Model) {
  return mb < 1 ? formatNumber(mb * 1000, { maximumFractionDigits: 1 }) + ' kB'
    : formatNumber(mb, { maximumFractionDigits: 2 }) + ' MB';
}

export function speed(m: Model) {
  const prefix = m.name === 'RNNoise' && m.ms === undefined ? '~' : '';
  return prefix + formatNumber(m.speed, { maximumFractionDigits: m.speed < .1 ? 3 : 2 }) + '×';
}

export const publishedRooms = datasets.reference.filter(m => m.sig !== null);

export function number(value: number) {
  return formatNumber(value, { maximumFractionDigits: 9, useGrouping: false });
}

export function studioEngine(model: Model) {
  if (model.name === 'Voice Isolator') return hasIsolator ? 'voice-isolator' : null;
  return model.name === 'v9' ? 'medium-speech-v9' : model.name.toLowerCase();
}
