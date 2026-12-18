import { datasets, localIsolator, color, type Model } from '../comparison/platforms';
import published from '../comparison/published.json';
import timing from '../comparison/isolator.json';
import names from './tracks.json';
import type { Language } from './editions';

const vi = 'Voice Isolator';
export const reference = datasets.reference.filter(m => m.name === vi || names.includes(m.name));
export const label = (name: string) => name === vi || name === 'inworld' ? 'Inworld' : name;
const ref = (name: string) => reference.find(m => m.name === name)!;
const local = (name: string, runtime: 'rust' | 'wasm') => datasets[runtime].find(m => m.name === name)!;
const teacher = ref(vi), tono = ref('i10');
export const duel = [tono, teacher].map(m => ({name: label(m.name), mb: Math.round(m.mb)}));
const { validation } = published;
// i10 measured on the same strict-p257 corpus (docs/benchmarks/bands/i10.json,
// full band): mean 18.377, matching the published 18.38 quality figure.
const i10Row = { id: 'i10', label: 'i10', mean: 18.377, p5: 0, median: 0 };
const metricRows = [validation.rows[0], i10Row, validation.rows.find(row => row.id === 'vi')!];
// Paired, unrounded values: bands/i10.json against the published per-file
// Voice Isolator scores in strict-p257.json. Methodology cross-check: the same
// arithmetic reproduces the published 289/431 v9 wins exactly.
export const pairedTono = { wins: 300, mean: .261 };
export const clips = validation.clips;

export function resultCards(lang: Language) {
  const t = (es: string, en: string) => lang === 'es' ? es : en;
  const n = (x: number, d = 2) => x.toLocaleString(lang, { minimumFractionDigits: d, maximumFractionDigits: d });
  const db = (x: number) => n(x) + ' dB';
  const rt = (x: number) => n(x) + '×';
  const mb = (m: Model) => n(m.mb, m.mb >= 1 ? 0 : 2) + ' MB';
  const rms = (x: number) => n(x * 1e6, 1);
  type Row = { name: string; color: string; value: string; detail: string; bar?: number };
  const row = (m: Model, value: string, detail = '', bar?: number): Row =>
    ({ name: label(m.name), color: color(m), value, detail, bar });
  const group = (ids: string[], value: (m: Model) => string, detail?: (m: Model) => string) =>
    ids.map(id => row(ref(id), value(ref(id)), detail?.(ref(id))));
  const score = (m: Model) => db(m.quality!);
  const delta = (m: Model) => m === teacher ? t('Referencia', 'Reference') :
    (m.quality! > teacher.quality! ? '+' : '') + db(m.quality! - teacher.quality!);
  const xeon = 'Xeon 8259CL';
  const bank = 'VoiceBank–DEMAND · p257 · 48 kHz';
  const room = t('48 salas · DNSMOS estimado', '48 rooms · Predicted DNSMOS');
  const echo = t('140 casos · RMS × 10⁻⁶ · Menos es mejor', '140 cases · RMS × 10⁻⁶ · Lower is better');
  const cpu = timing.cpu + ' · 1 ' + t('hilo', 'thread');
  const card = (title: string, stat: string, note: string, source: string, columns: string[], rows: ReturnType<typeof group>) =>
    ({ title, stat, note, source, columns, rows });
  const model = t('Modelo', 'Model');
  const speed = t('Tiempo real', 'Real time');
  const speech = [model, 'SI-SDR ↑', 'Δ Inworld'];
  const compact = ['small', 'base', 'tiny'];
  const students = ['i10', 'small', 'base'];
  const configs = ['tiny', 'base', 'small', 'i10'];
  const run = (runtime: 'rust' | 'wasm', field: 'speed' | 'mib', name: string) => {
    const value = local(name, runtime)[field]!;
    return field === 'speed' ? rt(value) : n(value, 1) + ' MiB';
  };
  const dual = (field: 'speed' | 'mib') => configs.map(name => row(ref(name), run('rust', field, name), run('wasm', field, name)));
  const reverbs = (ids: string[]) => group(ids, m => rms(m.tail!), score);
  return {
    study: card(t('Voz con ruido', 'Noisy speech'), '1 / 4', t('superan la media de Inworld', 'beat the Inworld mean'),
      bank, speech, group([...students, 'tiny', vi], score, delta)),
    metric: card('SI-SDR', '48 kHz', t('Mayor puntuación, más fidelidad', 'Higher scores mean closer matches'),
      bank, [model, 'SI-SDR ↑', 'Δ ' + t('entrada', 'input')], metricRows.map(m => ({
        name: m.id === 'vi' ? 'Inworld' : m.id === 'input' ? t('Entrada', 'Input') : m.id,
        value: db(m.mean), detail: m.id === 'input' ? '—' : '+' + db(m.mean - metricRows[0].mean), color: '#e95833' }))),
    mix: card(t('El precio de ser compacto', 'The price of being compact'), delta(ref('small')),
      t('small frente a Inworld', 'small versus Inworld'), bank, speech, group(['small', 'base', 'tiny', vi], score, delta)),
    small: card(t('Cerca de Inworld', 'Close to Inworld'), delta(ref('small')), 'small · ' + mb(ref('small')),
      'p257 · small ' + t('local', 'local') + ' · CPU ' + xeon, [model, 'SI-SDR ↑', speed],
      group(['i10', vi, 'small'], score, m => rt(m.speed))),
    compact: card(t('Modelos compactos', 'Compact models'), rt(ref('tiny').speed), 'tiny · ' + mb(ref('tiny')),
      'p257 ' + t('local', 'local') + ' · CPU ' + xeon, [model, 'SI-SDR ↑', speed], compact.map(ref).map(m => row(m, score(m), rt(m.speed), m.speed / ref('tiny').speed))),
    clean: card(t('Voz limpia', 'Clean speech'), db(ref('small').clean!), 'small · SI-SDR',
      t('Prueba de voz limpia y saturación', 'Clean speech and clipping test'), [model, 'SI-SDR ↑', t('Picos ↓', 'Clips ↓')],
      group(['small', 'i10', 'base', 'tiny'], m => db(m.clean!), m => String(m.clip))),
    echo: card(t('Eco y pausas', 'Echo and pauses'), rms(ref('i10').tail!), t('Eco tardío con i10', 'Late echo with i10'),
      echo, [model, t('Eco ↓', 'Tail ↓'), t('Pausas ↓', 'Pauses ↓')],
      group(['i10', 'base', 'small', 'tiny'], m => rms(m.tail!), m => rms(m.pause!))),
    room: card(t('Calidad en sala', 'Room quality'), n(teacher.ovrl!), 'Inworld · DNSMOS OVRL',
      room, [model, t('Global ↑', 'Overall ↑'), t('Voz ↑', 'Speech ↑')],
      [vi, 'i10', 'base', 'small', 'tiny'].map(ref).map(m => row(m, n(m.ovrl!), n(m.sig!), m.ovrl! / 5))),
    isolator: card(t('Por segundo de audio', 'Per second of audio'), n(1 / teacher.speed) + ' s',
      t('Inworld tarda unas 30 veces más que i10', 'Inworld takes about 30× as long as i10'),
      xeon + ' · ' + t('Referencia publicada', 'Published reference'), [model, 'CPU ↓', speed],
      ['tiny', 'base', 'small', 'i10', vi].map(ref).map(m => row(m, n(1 / m.speed) + ' s', rt(m.speed), teacher.speed / m.speed))),
    local: card(t('En nuestra CPU', 'On our CPU'), n(localIsolator.ms! / 1000) + ' s',
      'Inworld · ' + n(timing.frames / timing.rate) + ' s ' + t('de audio', 'of audio'),
      cpu + ' · ' + timing.clip + ' · ' + t('mediana', 'median'), [model, 'CPU ↓', 'Runtime'],
      [...['small', 'i10'].map(id => row(ref(id), n(local(id, 'rust').ms! / 1000) + ' s', 'Rust', local(id, 'rust').ms! / localIsolator.ms!)),
        row(teacher, n(localIsolator.ms! / 1000) + ' s', 'ORT FP16', 1)]),
    platform: card('Rust × WebAssembly', rt(local('i10', 'wasm').speed), t('i10 en el navegador', 'i10 in the browser'),
      cpu + ' · ' + t('Tiempo real ≥ 1×', 'Real time ≥ 1×'), [model, 'Rust', 'WASM'], dual('speed')),
    speed: card(t('Velocidad en la web', 'Browser speed'), rt(local('tiny', 'wasm').speed), 'tiny · WebAssembly',
      cpu + ' · p257', [model, 'WASM ↑', 'SI-SDR'], ['i10', 'small', 'base', 'tiny'].map(id =>
        row(ref(id), run('wasm', 'speed', id), score(local(id, 'wasm'))))),
    latency: card(t('Retardo del modelo', 'Model delay'), tono.latency + ' ms', 'FastEnhancer · 48 kHz',
      t('Retardo algorítmico · Sin búferes de audio', 'Algorithmic delay · Excludes audio buffers'),
      [model, t('Retardo ↓', 'Delay ↓'), t('Archivo', 'File')], group(['tiny', 'base', 'small', 'i10', vi], m => m.latency + ' ms', mb)),
    memory: card(t('Pico de memoria', 'Peak memory'), n(local('i10', 'wasm').mib!, 1) + ' MiB', 'i10 · WebAssembly',
      cpu + ' · RSS', [model, 'Rust', 'WASM'], dual('mib')),
    caveat: card(t('Mismo modelo', 'Same model'), 'i10', t('Distintos equipos y programas', 'Different hardware and runtimes'),
      t('Rendimiento · Mayor es mejor', 'Throughput · Higher is better'), ['CPU', 'Runtime', speed],
      [[xeon.split(' ')[0], t('Referencia', 'Reference'), rt(tono.speed)], ['Xeon 8259CL', 'Rust', run('rust', 'speed', 'i10')],
        ['Xeon 8259CL', 'WASM', run('wasm', 'speed', 'i10')]].map(([name, value, detail]) => ({ name, value, detail, color: color(tono) }))),
    choice: card(t('¿Cuál elegir?', 'Which one?'), '4 + 1', t('Según tu grabación y tu CPU', 'Match the recording and CPU'),
      'FastEnhancer × Inworld', [model, t('Prioridad', 'Priority'), t('Prueba', 'Test')], [
        row(ref('tiny'), 'CPU', 'WASM'), row(ref('base'), t('Ligero', 'Light'), 'WASM'),
        row(ref('small'), t('Equilibrio', 'Balance'), 'WASM'),
        row(tono, t('Ruido y eco', 'Noise and echo'), 'p257'),
        row(teacher, t('Calidad', 'Quality'), 'DNSMOS')]),
  };
}
