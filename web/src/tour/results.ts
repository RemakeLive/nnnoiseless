import { datasets, localIsolator, color, type Model } from '../comparison/platforms';
import published from '../comparison/published.json';
import timing from '../comparison/isolator.json';
import { flagship, label, modelIds, modelName, studentIds, teacher, tourTitle } from './lineup';
import type { Language } from './editions';

// Preserve publication order for the plot, and reel order for unranked cards.
const names = modelIds.map(modelName);
export const reference = datasets.reference.filter(m => names.includes(m.name));
const ref = (name: string) => reference.find(m => m.name === name)!;
const local = (m: Model, runtime: 'rust' | 'wasm') => datasets[runtime].find(row => row.name === m.name)!;
const lead = ref(flagship.id);
const baseline = ref(teacher.name);
const students = studentIds.map(ref);
const models = names.map(ref);
const byQuality = [...students].sort((a, b) => b.quality! - a.quality!);
const compact = byQuality.filter(m => m !== lead);
const byClean = [...students].sort((a, b) => b.clean! - a.clean!);
const byTail = [...students].sort((a, b) => a.tail! - b.tail!);
const byRoom = [...models].sort((a, b) => b.ovrl! - a.ovrl!);
// AnimatedRanking reverses the speed rows to bring the fastest browser model to the top.
const byBrowserSpeed = students.map(m => local(m, 'wasm')).sort((a, b) => a.speed - b.speed);
const speedRatio = Math.round(lead.speed / baseline.speed);
const aboveTeacher = students.filter(m => m.quality! > baseline.quality!).length;

// Editorial selections for the close-up, local race and card headlines.
const balanced = compact[0];
const fastestCompact = [...compact].sort((a, b) => b.speed - a.speed)[0];
const fastestBrowser = byBrowserSpeed.at(-1)!;
const cleanest = byClean[0];
const leastEcho = byTail[0];

export const duel = [lead, baseline].map(m => ({ name: label(m.name), mb: Math.round(m.mb) }));
const { validation } = published;
const measurement = (id: string) => validation.rows.find(row => row.id === id)!;
const input = measurement('input');
const metricRows = [input, measurement(flagship.id), measurement(teacher.validationId)];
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
  const group = (models: Model[], value: (m: Model) => string, detail?: (m: Model) => string) =>
    models.map(m => row(m, value(m), detail?.(m)));
  const score = (m: Model) => db(m.quality!);
  const delta = (m: Model) => m === baseline ? t('Referencia', 'Reference') :
    (m.quality! > baseline.quality! ? '+' : '') + db(m.quality! - baseline.quality!);
  const xeon = 'Xeon 8259CL';
  const bank = 'VoiceBank–DEMAND · p257 · 48 kHz';
  const room = t('48 salas · DNSMOS estimado', '48 rooms · Predicted DNSMOS');
  const echo = t('140 casos · RMS × 10⁻⁶ · Menos es mejor', '140 cases · RMS × 10⁻⁶ · Lower is better');
  const cpu = timing.cpu + ' · 1 ' + t('hilo', 'thread');
  const card = (title: string, stat: string, note: string, source: string, columns: string[], rows: Row[]) =>
    ({ title, stat, note, source, columns, rows });
  const model = t('Modelo', 'Model');
  const speed = t('Tiempo real', 'Real time');
  const speech = [model, 'SI-SDR ↑', 'Δ ' + teacher.label];
  const run = (runtime: 'rust' | 'wasm', field: 'speed' | 'mib', m: Model) => {
    const value = local(m, runtime)[field]!;
    return field === 'speed' ? rt(value) : n(value, 1) + ' MiB';
  };
  const dual = (field: 'speed' | 'mib') => group(students, m => run('rust', field, m), m => run('wasm', field, m));
  // Editorial recommendations follow the same roles as the featured cards.
  const choice = (m: Model) => {
    if (m === baseline) return row(m, t('Calidad', 'Quality'), 'DNSMOS');
    if (m === lead) return row(m, t('Ruido y eco', 'Noise and echo'), 'p257');
    if (m === fastestCompact) return row(m, 'CPU', 'WASM');
    if (m === balanced) return row(m, t('Equilibrio', 'Balance'), 'WASM');
    return row(m, t('Ligero', 'Light'), 'WASM');
  };
  return {
    study: card(t('Voz con ruido', 'Noisy speech'), aboveTeacher + ' / ' + students.length,
      t(`superan la media de ${teacher.label}`, `beat the ${teacher.label} mean`),
      bank, speech, group([...byQuality, baseline], score, delta)),
    metric: card('SI-SDR', '48 kHz', t('Mayor puntuación, más fidelidad', 'Higher scores mean closer matches'),
      bank, [model, 'SI-SDR ↑', 'Δ ' + t('entrada', 'input')], metricRows.map(m => ({
        name: m.id === teacher.validationId ? teacher.label : m === input ? t('Entrada', 'Input') : m.id,
        value: db(m.mean), detail: m === input ? '—' : '+' + db(m.mean - input.mean), color: '#e95833' }))),
    mix: card(t('El precio de ser compacto', 'The price of being compact'), delta(balanced),
      balanced.name + t(' frente a ', ' versus ') + teacher.label, bank, speech, group([...compact, baseline], score, delta)),
    small: card(t('Cerca de ', 'Close to ') + teacher.label, delta(balanced), balanced.name + ' · ' + mb(balanced),
      'p257 · ' + balanced.name + ' local · CPU ' + xeon, [model, 'SI-SDR ↑', speed],
      group([lead, baseline, balanced], score, m => rt(m.speed))),
    compact: card(t('Modelos compactos', 'Compact models'), rt(fastestCompact.speed), fastestCompact.name + ' · ' + mb(fastestCompact),
      'p257 local · CPU ' + xeon, [model, 'SI-SDR ↑', speed],
      compact.map(m => row(m, score(m), rt(m.speed), m.speed / fastestCompact.speed))),
    clean: card(t('Voz limpia', 'Clean speech'), db(cleanest.clean!), cleanest.name + ' · SI-SDR',
      t('Prueba de voz limpia y saturación', 'Clean speech and clipping test'), [model, 'SI-SDR ↑', t('Picos ↓', 'Clips ↓')],
      group(byClean, m => db(m.clean!), m => String(m.clip))),
    echo: card(t('Eco y pausas', 'Echo and pauses'), rms(leastEcho.tail!), t('Eco tardío con ', 'Late echo with ') + leastEcho.name,
      echo, [model, t('Eco ↓', 'Tail ↓'), t('Pausas ↓', 'Pauses ↓')],
      group(byTail, m => rms(m.tail!), m => rms(m.pause!))),
    room: card(t('Calidad en sala', 'Room quality'), n(baseline.ovrl!), teacher.label + ' · DNSMOS OVRL',
      room, [model, t('Global ↑', 'Overall ↑'), t('Voz ↑', 'Speech ↑')],
      byRoom.map(m => row(m, n(m.ovrl!), n(m.sig!), m.ovrl! / 5))),
    isolator: card(t('Por segundo de audio', 'Per second of audio'), n(1 / baseline.speed) + ' s',
      t(`${teacher.label} tarda unas ${speedRatio} veces más que ${lead.name}`, `${teacher.label} takes about ${speedRatio}× as long as ${lead.name}`),
      xeon + ' · ' + t('Referencia publicada', 'Published reference'), [model, 'CPU ↓', speed],
      models.map(m => row(m, n(1 / m.speed) + ' s', rt(m.speed), baseline.speed / m.speed))),
    local: card(t('En nuestra CPU', 'On our CPU'), n(localIsolator.ms! / 1000) + ' s',
      teacher.label + ' · ' + n(timing.frames / timing.rate) + ' s ' + t('de audio', 'of audio'),
      cpu + ' · ' + timing.clip + ' · ' + t('mediana', 'median'), [model, 'CPU ↓', 'Runtime'],
      [...[balanced, lead].map(m => {
        const ms = local(m, 'rust').ms!;
        return row(m, n(ms / 1000) + ' s', 'Rust', ms / localIsolator.ms!);
      }), row(baseline, n(localIsolator.ms! / 1000) + ' s', 'ORT FP16', 1)]),
    platform: card('Rust × WebAssembly', run('wasm', 'speed', lead), lead.name + t(' en el navegador', ' in the browser'),
      cpu + ' · ' + t('Tiempo real ≥ 1×', 'Real time ≥ 1×'), [model, 'Rust', 'WASM'], dual('speed')),
    speed: card(t('Velocidad en la web', 'Browser speed'), rt(fastestBrowser.speed), fastestBrowser.name + ' · WebAssembly',
      cpu + ' · p257', [model, 'WASM ↑', 'SI-SDR'], group(byBrowserSpeed, m => rt(m.speed), score)),
    latency: card(t('Retardo del modelo', 'Model delay'), lead.latency + ' ms', 'FastEnhancer · 48 kHz',
      t('Retardo algorítmico · Sin búferes de audio', 'Algorithmic delay · Excludes audio buffers'),
      [model, t('Retardo ↓', 'Delay ↓'), t('Archivo', 'File')], group(models, m => m.latency + ' ms', mb)),
    memory: card(t('Pico de memoria', 'Peak memory'), run('wasm', 'mib', lead), lead.name + ' · WebAssembly',
      cpu + ' · RSS', [model, 'Rust', 'WASM'], dual('mib')),
    caveat: card(t('Mismo modelo', 'Same model'), lead.name, t('Distintos equipos y programas', 'Different hardware and runtimes'),
      t('Rendimiento · Mayor es mejor', 'Throughput · Higher is better'), ['CPU', 'Runtime', speed],
      [[xeon.split(' ')[0], t('Referencia', 'Reference'), rt(lead.speed)], [xeon, 'Rust', run('rust', 'speed', lead)],
        [xeon, 'WASM', run('wasm', 'speed', lead)]].map(([name, value, detail]) => ({ name, value, detail, color: color(lead) }))),
    choice: card(t('¿Cuál elegir?', 'Which one?'), students.length + ' + 1', t('Según tu grabación y tu CPU', 'Match the recording and CPU'),
      tourTitle, [model, t('Prioridad', 'Priority'), t('Prueba', 'Test')], models.map(choice)),
  };
}
