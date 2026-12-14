import { hasIsolator } from '../app/isolator';
import { formatNumber } from '../i18n';
import published from './students.json';
import studio from './studio.json';

export type Platform = 'rust' | 'wasm' | 'reference';
type Row = typeof published[number];
export type Model = { [K in keyof Row]: Row[K] } & {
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
  return metadata.filter(m => m.name !== 'Voice Isolator').map(m => ({
    ...m, ...rooms.get(m.name)!, ...timings.get(m.name)!,
    wins: wins.get(m.name), mb: sizes.get(m.name)!, quality: quality.get(m.name)!, narrow: narrow.get(m.name)!,
  }));
}

export const datasets: Record<Platform, Model[]> = {
  rust: measured('rust'),
  wasm: measured('wasm'),
  reference: published.map(m => ({ ...m, quality: m.quality ?? quality.get(m.name)! })),
};

export function speed(m: Model) {
  const prefix = m.name === 'RNNoise' && m.ms === undefined ? '~' : '';
  return prefix + formatNumber(m.speed, { maximumFractionDigits: 2 }) + '×';
}

export const publishedRooms = datasets.reference.filter(m => m.sig !== null);

export function number(value: number) {
  return formatNumber(value, { maximumFractionDigits: 9, useGrouping: false });
}

export function studioEngine(model: Model) {
  if (model.name === 'Voice Isolator') return hasIsolator ? 'voice-isolator' : null;
  return model.name === 'v9' ? 'medium-speech-v9' : model.name.toLowerCase();
}
