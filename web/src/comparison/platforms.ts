import published from './students.json';
import studio from './studio.json';
import { element, format, table } from './ui';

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
  return prefix + Number(m.speed.toFixed(2)) + '×';
}

export function performanceTables() {
  const rows = element('div');
  const model = 'Model';
  const title = 'Speech fidelity · 431 recordings';
  rows.append(element('h4', title), table(
    [model, '48 kHz (dB)', '16 kHz (dB)', 'Wins vs. RNNoise (48 / 16 kHz)', 'Algorithmic delay',
      'Parameters', 'Model size'],
    datasets.rust.map(m => [m.name, format(m.quality, 2), format(m.narrow!, 2),
      m.name === 'RNNoise' ? 'Baseline' : m.wins!.join(' / '),
      m.latency + ' ms', m.params, m.mb + ' MB']),
    title,
  ));
  const timing = 'BC-250 · 2.22 s recording';
  rows.append(element('h4', timing), table(
    [model, 'Rust', 'WASM', 'Rust (ms)', 'WASM (ms)', 'Rust RSS (MiB)', 'WASM RSS (MiB)'],
    datasets.rust.map((r, i) => {
      const w = datasets.wasm[i];
      return [r.name, speed(r), speed(w), format(r.ms!, 1), format(w.ms!, 1),
        format(r.mib!, 1), format(w.mib!, 1)];
    }), timing,
  ), element('p', 'Median of three runs after warm-up. Peak resident memory covers the native process or the Chromium renderer, including the runtime. File processing time excludes downloads and playback.', 'evidence-note'));
  return rows;
}
