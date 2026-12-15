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
const teacher = ref(vi), tono = ref('tono9');
const { validation, reverberation } = published;
const paired = validation.pairedV9VsVoiceIsolator;
const reverb = (id: string) => reverberation.rows.find(row => row.id === id)!;
const dry = validation.rows.find(row => row.id === 'dry')!;
// Paired, unrounded values from strict-p257-tono9.json (see docs/comparison.md).
export const pairedTono = { wins: 278, mean: .207 };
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
  const delta = (m: Model) => m === tono ? '+' + n(pairedTono.mean, 3) + ' dB' : m === teacher ? t('Referencia', 'Reference') :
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
  const file = t('Archivo', 'File');
  const speech = [model, 'SI-SDR ↑', 'Δ Inworld'];
  const compact = ['small', 'base', 'tiny'];
  const students = ['tono9', 'sala75', 'mix90'];
  const configs = ['tiny', 'small', 'tono9'];
  const run = (runtime: 'rust' | 'wasm', field: 'speed' | 'mib', name: string) => {
    const value = local(name, runtime)[field]!;
    return field === 'speed' ? rt(value) : n(value, 1) + ' MiB';
  };
  const dual = (field: 'speed' | 'mib') => configs.map(name => row(ref(name), run('rust', field, name), run('wasm', field, name)));
  const reverbs = (ids: string[]) => group(ids, m => rms(m.tail!), score);
  const reduction = (key: 'pause' | 'tail') => '−' + n(100 * (1 - tono[key]! / teacher[key]!), 0) + '%';
  return {
    study: card(t('Voz con ruido', 'Noisy speech'), '4 / 9', t('superan la media de Inworld', 'beat the Inworld mean'),
      bank, speech, group([...students, 'v9', vi], score, delta)),
    metric: card('SI-SDR', '48 kHz', t('Mayor puntuación, más fidelidad', 'Higher scores mean closer matches'),
      bank, [model, 'SI-SDR ↑', 'Δ ' + t('entrada', 'input')], validation.rows.map(m => ({
        name: m.id === 'vi' ? 'Inworld' : m.id === 'input' ? t('Entrada', 'Input') : m.id,
        value: db(m.mean), detail: m.id === 'input' ? '—' : '+' + db(m.mean - validation.rows[0].mean), color: '#e95833' }))),
    mix: card(t('Una ventaja estrecha', 'A narrow lead'), '+' + db(ref('sala75').quality! - teacher.quality!),
      t('sala75 frente a Inworld', 'sala75 over Inworld'), bank, speech, group(['sala75', 'mix90', 'v9', vi], score, delta)),
    small: card(t('Cerca de Inworld', 'Close to Inworld'), delta(ref('small')), 'small · ' + mb(ref('small')),
      'p257 · small ' + t('local', 'local') + ' · CPU ' + xeon, [model, 'SI-SDR ↑', speed],
      group(['tono9', vi, 'small'], score, m => rt(m.speed))),
    compact: card(t('Modelos compactos', 'Compact models'), rt(ref('tiny').speed), 'tiny · ' + mb(ref('tiny')),
      'p257 ' + t('local', 'local') + ' · CPU ' + xeon, [model, 'SI-SDR ↑', speed], compact.map(ref).map(m => row(m, score(m), rt(m.speed), m.speed / ref('tiny').speed))),
    paired: card(t('Victorias por archivo', 'Per-file wins'), paired.wins + ' / ' + clips, 'v9 vs. Inworld',
      'p257 · v9 · ' + t('IC', 'CI') + ' 95% [' + paired.ci95.map(x => n(x, 3)).join(' – ') + '] dB',
      [model, t('Victorias', 'Wins'), t('Δ medio', 'Mean Δ')], [
        row(ref('v9'), String(paired.wins), '+' + n(paired.mean, 3) + ' dB'),
        row(tono, String(pairedTono.wins), '+' + n(pairedTono.mean, 3) + ' dB')]),
    v9: card(t('El punto débil de v9', 'Where v9 struggles'), 'v9', t('Fiel con ruido, más eco en sala', 'Good with noise, more room echo'),
      echo, [model, t('Eco ↓', 'Tail ↓'), 'p257 ↑'], reverbs(['tono9', vi, 'v9'])),
    sala: card(t('Eco tardío', 'Late echo'), reduction('tail'), 'tono9 vs. Inworld',
      echo, [model, t('Eco ↓', 'Tail ↓'), 'p257 ↑'], reverbs([...students, vi])),
    clean: card(t('Voz limpia', 'Clean speech'), db(ref('mix90').clean!), 'mix90 · SI-SDR',
      t('Prueba de voz limpia y saturación', 'Clean speech and clipping test'), [model, 'SI-SDR ↑', t('Picos ↓', 'Clips ↓')],
      group(['mix90', 'sala75', 'tono9', vi], m => db(m.clean!), m => String(m.clip))),
    echo: card(t('Eco y pausas', 'Echo and pauses'), reduction('tail'), t('Eco tardío con tono9', 'Late echo with tono9'),
      echo, [model, t('Eco ↓', 'Tail ↓'), t('Pausas ↓', 'Pauses ↓')], [
        ...group(['tono9', 'sala75', vi], m => rms(m.tail!), m => rms(m.pause!)),
        { name: 'tono9 Δ', value: reduction('tail'), detail: reduction('pause'), color: color(tono) }]),
    room: card(t('Calidad en sala', 'Room quality'), n(teacher.ovrl!), 'Inworld · DNSMOS OVRL',
      room, [model, t('Global ↑', 'Overall ↑'), t('Voz ↑', 'Speech ↑')],
      [vi, 'rts', 'tono9', 'sala75', 'mix90', 'v9'].map(ref).map(m => row(m, n(m.ovrl!), n(m.sig!), m.ovrl! / 5))),
    quality: card(t('Naturalidad de voz', 'Speech quality'), n(teacher.sig!), 'Inworld · DNSMOS SIG',
      room, [model, 'SIG ↑', 'OVRL ↑'], group([vi, 'rts', 'tono9', 'v9'], m => n(m.sig!), m => n(m.ovrl!))),
    dry: card(t('El coste de secar la voz', 'The cost of less echo'), db(dry.mean), 'dry · p257',
      t('Otro informe · ', 'Separate report · ') + echo, [model, t('Eco ↓', 'Tail ↓'), t('Picos ↓', 'Clips ↓')],
      ['vi', 'dry', 'rts'].map(id => row(id === 'dry' ? local(id, 'rust') : ref(id === 'vi' ? vi : id),
        rms(reverb(id).tailRms), String(reverb(id).clipped)))),
    isolator: card(t('Por segundo de audio', 'Per second of audio'), n(1 / teacher.speed) + ' s',
      t('Inworld tarda unas 21 veces más que tono9', 'Inworld takes about 21× as long as tono9'),
      xeon + ' · ' + t('Referencia publicada', 'Published reference'), [model, 'CPU ↓', speed],
      ['small', 'mix90', 'tono9', vi].map(ref).map(m => row(m, n(1 / m.speed) + ' s', rt(m.speed), teacher.speed / m.speed))),
    local: card(t('En nuestra CPU', 'On our CPU'), n(localIsolator.ms! / 1000) + ' s',
      'Inworld · ' + n(timing.frames / timing.rate) + ' s ' + t('de audio', 'of audio'),
      cpu + ' · ' + timing.clip + ' · ' + t('mediana', 'median'), [model, 'CPU ↓', 'Runtime'],
      [...['small', 'tono9'].map(id => row(ref(id), n(local(id, 'rust').ms! / 1000) + ' s', 'Rust', local(id, 'rust').ms! / localIsolator.ms!)),
        row(teacher, n(localIsolator.ms! / 1000) + ' s', 'ORT FP16', 1)]),
    platform: card('Rust × WebAssembly', rt(local('small', 'wasm').speed), t('small en el navegador', 'small in the browser'),
      cpu + ' · ' + t('Tiempo real ≥ 1×', 'Real time ≥ 1×'), [model, 'Rust', 'WASM'], dual('speed')),
    speed: card(t('Velocidad en la web', 'Browser speed'), rt(local('tiny', 'wasm').speed), 'tiny · WebAssembly',
      cpu + ' · p257', [model, 'WASM ↑', 'SI-SDR'], ['tono9', 'small', 'base', 'tiny'].map(id =>
        row(ref(id), run('wasm', 'speed', id), score(local(id, 'wasm'))))),
    size: card(t('Tamaño del modelo', 'Model size'), mb(teacher), 'Inworld · Voice Isolator',
      t('Pesos publicados · Versión de referencia', 'Published weights · Reference version'),
      [model, file, t('Parámetros', 'Parameters')], group(['tiny', 'base', 'small', 'tono9', vi], mb, m => m.params)),
    latency: card(t('Retardo del modelo', 'Model delay'), tono.latency + ' ms', 'FastEnhancer · 48 kHz',
      t('Retardo algorítmico · Sin búferes de audio', 'Algorithmic delay · Excludes audio buffers'),
      [model, t('Retardo ↓', 'Delay ↓'), file], group(['tiny', 'small', 'tono9', vi], m => m.latency + ' ms', mb)),
    memory: card(t('Pico de memoria', 'Peak memory'), n(local('tono9', 'rust').mib!, 1) + ' MiB', 'tono9 · Rust',
      cpu + ' · RSS', [model, 'Rust', 'WASM'], dual('mib')),
    caveat: card(t('Mismo modelo', 'Same model'), 'tono9', t('Distintos equipos y programas', 'Different hardware and runtimes'),
      t('Rendimiento · Mayor es mejor', 'Throughput · Higher is better'), ['CPU', 'Runtime', speed],
      [[xeon.split(' ')[0], t('Referencia', 'Reference'), rt(tono.speed)], ['BC-250', 'Rust', run('rust', 'speed', 'tono9')],
        ['BC-250', 'WASM', run('wasm', 'speed', 'tono9')]].map(([name, value, detail]) => ({ name, value, detail, color: color(tono) }))),
    choice: card(t('¿Cuál elegir?', 'Which one?'), '9 + 1', t('Según tu grabación y tu CPU', 'Match the recording and CPU'),
      'FastEnhancer × Inworld', [model, t('Prioridad', 'Priority'), t('Prueba', 'Test')], [
        row(ref('tiny'), 'CPU', 'WASM'), row(ref('small'), t('Equilibrio', 'Balance'), 'WASM'),
        row(tono, t('Ruido', 'Noise'), 'p257'), row(ref('rts'), t('Salas', 'Rooms'), 'DNSMOS'),
        row(teacher, t('Calidad', 'Quality'), 'DNSMOS')]),
  };
}
