import './style.css';
import './motion.css';
import evidence from './published.json';
import localData from './bc250.json';

type Run = {
  scenario: string;
  elapsedMs: number;
  rtf: number;
  clippedSamples: number;
  peak: number;
  clips: number;
  siSdrDb: number | null;
  deltaSiSdrDb: number | null;
};
type Model = {
  id: string;
  label: string;
  hopSamples: number;
  alignmentSamples: number;
  results: Run[];
  hopP50Ms: number | null;
  hopP99Ms: number | null;
};
type LocalReport = {
  sampleRate: number;
  repeats: number;
  scenarios: { id: string; label: string }[];
  models: Model[];
  limitations: string[];
  provenance: { cpu: string; corpus: string; license: string; licenseUrl: string; inputUrl: string; notes: string | string[] };
};

const local: LocalReport = localData;
const { validation, reverberation } = evidence;
const names: Record<string, string> = {
  rnnoise: 'RNNoise (default)',
  'medium-speech-v9': 'Medium Speech v9',
  rts: 'RTS',
  dry: 'Dry',
};
const modelName = (model: Model) => names[model.id] ?? model.label;

function element(tag: string, text?: string, cls?: string): HTMLElement {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (cls) node.className = cls;
  return node;
}

function mount(id: string): HTMLElement {
  const node = document.getElementById(id);
  if (!node) throw new Error('Missing comparison element: ' + id);
  return node;
}

function source(label: string, href: string): HTMLElement {
  const node = document.createElement('a');
  node.textContent = label;
  // Sources are versioned, reviewed build-time benchmark data.
  const url = new URL(href);
  if (url.protocol !== 'https:') throw new Error('Expected an HTTPS source URL');
  node.href = url.href;
  return node;
}

function format(value: number | null, digits: number, suffix = ''): string {
  return value == null || !Number.isFinite(value) ? '—' : value.toFixed(digits) + suffix;
}

function signed(value: number | null, digits = 2): string {
  if (value == null) return '—';
  return (value > 0 ? '+' : '') + value.toFixed(digits) + ' dB';
}

type ChartRow = { label: string; value: number; display: string; category?: 'neutral' | 'reference' };
function chart(
  rows: ChartRow[], label: string, suggestedMax: number, unitLabel: string,
): HTMLElement {
  const chartFrame = element('div', undefined, 'chart-frame');
  const list = element('ul', undefined, 'chart');
  list.setAttribute('aria-label', label);
  const scale = Math.max(...rows.map((row) => row.value), suggestedMax);
  const scaleFmt = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
  for (const [index, row] of rows.entries()) {
    const li = element('li');
    li.style.setProperty('--bar-index', String(index));
    const track = element('span', undefined, 'track');
    track.setAttribute('aria-hidden', 'true');
    const bar = element('span', undefined, 'fill' + (row.category ? ' ' + row.category : ''));
    bar.style.width = Math.abs(row.value) / scale * 100 + '%';
    track.append(bar);
    li.append(element('span', row.label), track, element('span', row.display, 'value'));
    list.append(li);
  }
  const axis = element('div', undefined, 'chart-axis');
  axis.setAttribute('aria-hidden', 'true');
  const scaleNote = element('span', undefined, 'chart-scale');
  scaleNote.append(element('span', '0'), element('span', scaleFmt.format(scale / 2)), element('span', scaleFmt.format(scale) + ' ' + unitLabel));
  axis.append(scaleNote);
  chartFrame.append(list, axis);
  return chartFrame;
}

function heading(overline: string, title: string, description: string): HTMLElement {
  const header = element('header');
  header.append(element('p', overline, 'eyebrow'), element('h2', title), element('p', description));
  return header;
}

function footnote(text: string, url: string): HTMLElement {
  const node = element('p', undefined, 'source');
  node.append(source(text, url));
  return node;
}

function publishedBars(): void {
  const voice = mount('validation');
  const echo = mount('reverberation');
  const categories = (id: string) => id === 'input' ? 'neutral' as const : id === 'vi' ? 'reference' as const : undefined;
  voice.append(
    heading('Published · VoiceBank–DEMAND p257', 'Noisy speech fidelity', validation.clips + ' files · mean SI-SDR in dB, higher is better'),
    chart(validation.rows.map((r) => ({ label: r.label, value: r.mean, display: format(r.mean, 2, ' dB'), category: categories(r.id) })), 'Published VoiceBank–DEMAND mean SI-SDR', 20, 'dB'),
    element('p', 'Medium Speech v9 was ' + signed(validation.pairedV9VsVoiceIsolator.mean, 3) +
      ' ahead of Voice Isolator on average, with a reported 95% interval of ' +
      validation.pairedV9VsVoiceIsolator.ci95.map((x) => format(x, 3)).join(' to ') + ' dB.'),
    disclosure('All published speech scores', table(
      ['Model', 'Mean', 'P5', 'Median'],
      validation.rows.map((r) => [r.label, format(r.mean, 2, ' dB'), format(r.p5, 2, ' dB'), format(r.median, 2, ' dB')]),
      'Published speech quality summary',
    )),
    footnote('Source: per-file benchmark results', validation.source),
  );
  echo.append(
    heading('Reported · Internal reverb set', 'Residual room echo', reverberation.cases + ' cases · late-tail RMS, lower is better'),
    chart(reverberation.rows.map((r) => ({ label: r.label, value: r.tailRms, display: format(r.tailRms, 5), category: categories(r.id) })), 'Published late-tail RMS', 0.006, 'RMS'),
    element('p', 'RTS left more tail than Dry but had zero full-scale samples on this set. That is not a clipping guarantee.'),
    disclosure('All reported reverberation scores', table(
      ['Model', 'Tail RMS', 'Direct-speech gain', 'Clean SI-SDR', 'Full-scale samples'],
      reverberation.rows.map((r) => [r.label, format(r.tailRms, 5), signed(r.dryGain), format(r.cleanSisdR, 2, ' dB'), String(r.clipped)]),
      'Reported reverberation summary',
    )),
    footnote('Source: original model report', reverberation.source),
  );
}

function summary(): void {
  const students = new Set(['v9', 'rts', 'dry']);
  const speech = validation.rows.filter((r) => students.has(r.id)).reduce((a, b) => b.mean > a.mean ? b : a);
  const reverb = reverberation.rows.filter((r) => students.has(r.id)).reduce((a, b) => b.tailRms < a.tailRms ? b : a);
  const cards = [
    ['Close-mic speech', speech.label, format(speech.mean, 2, ' dB') + ' mean SI-SDR · best of the three students on p257.'],
    ['Strongest dereverberation', reverb.label, format(reverb.tailRms, 5) + ' late-tail RMS · ' + reverb.clipped + ' samples reached full scale in the internal set.'],
    ['BC-250 comparison', local.models.length + ' models', local.scenarios.length + ' conditions · ' + local.repeats + ' timed passes per clip.'],
  ];
  for (const [label, value, detail] of cards) {
    const node = element('article', undefined, 'summary');
    node.append(element('p', label, 'eyebrow'), element('strong', value), element('p', detail));
    mount('summary').append(node);
  }
}

function disclosure(label: string, contents: HTMLElement): HTMLElement {
  const details = element('details');
  details.append(element('summary', label), contents);
  return details;
}

function table(headers: string[], rows: string[][], label: string): HTMLElement {
  const wrapper = element('div', undefined, 'scroll');
  wrapper.tabIndex = 0;
  wrapper.setAttribute('role', 'region');
  wrapper.setAttribute('aria-label', label + ' (scrollable)');
  const table = document.createElement('table');
  table.setAttribute('aria-label', label);
  const header = table.createTHead().insertRow();
  for (const title of headers) {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = title;
    header.append(th);
  }
  const body = table.createTBody();
  for (const row of rows) {
    const tr = body.insertRow();
    row.forEach((value, i) => {
      if (i === 0) {
        const th = document.createElement('th');
        th.scope = 'row';
        th.textContent = value;
        tr.append(th);
      } else tr.insertCell().textContent = value;
    });
  }
  wrapper.append(table);
  return wrapper;
}

function localSection(): void {
  const select = document.querySelector<HTMLSelectElement>('#scenario');
  const metric = document.querySelector<HTMLSelectElement>('#metric');
  if (!select || !metric) throw new Error('Missing benchmark controls');
  const scenarioSelect = select;
  const metricSelect = metric;
  for (const scenario of local.scenarios) {
    select.add(new Option(scenario.label, scenario.id));
  }
  if (local.scenarios.some((s) => s.id === 'fan')) select.value = 'fan';
  mount('local-subtitle').textContent = local.sampleRate / 1000 + ' kHz mono · median of ' + local.repeats + ' runs per clip · lower real-time factor is faster.';
  function render(scenario: string): void {
    const items = local.models.flatMap((model) => {
      const run = model.results.find((r) => r.scenario === scenario);
      return run ? [{ model, run }] : [];
    });
    const panel = element('div', undefined, 'local-result');
    const figure = element('div');
    if (metricSelect.value === 'quality') {
      const scoreRows = items.filter(({ run }) => run.siSdrDb !== null).map(({ model, run }) => ({
        label: modelName(model), value: run.siSdrDb ?? 0,
        display: format(run.siSdrDb, 2, ' dB'), category: model.id === 'rnnoise' ? 'reference' as const : undefined,
      }));
      figure.append(element('h3', 'Output speech fidelity'));
      if (scoreRows.some(({ value }) => value < 0)) {
        figure.append(table(['Model', 'SI-SDR'], scoreRows.map((row) => [row.label, row.display]), 'Measured speech fidelity'));
      } else {
        figure.append(chart(scoreRows, 'Measured speech fidelity', 20, 'dB SI-SDR'));
      }
    } else {
      figure.append(element('h3', 'Real-time factor'), chart(items.map(({ model, run }) => ({
        label: modelName(model), value: run.rtf, display: format(run.rtf, 3, ' RTF'),
        category: model.id === 'rnnoise' ? 'reference' : undefined,
      })), 'Measured real-time factor', 1, 'RTF'));
    }
    const detail = element('div');
    detail.append(table(
      ['Model', 'Run time', 'SI-SDR', 'SI-SDR Δ', 'Full-scale samples'],
      items.map(({ model, run }) => [modelName(model), format(run.elapsedMs, 1, ' ms'), format(run.siSdrDb, 2, ' dB'), signed(run.deltaSiSdrDb), String(run.clippedSamples)]),
      'Detailed local timings and measurement',
    ));
    detail.append(element('p', 'SI-SDR change is against the unprocessed input for this condition. “—” means the metric does not apply or was not measured.'));
    detail.append(disclosure('Frame timing and alignment', table(
      ['Model', 'Hop', 'Hop p50', 'Hop p99', 'Alignment delay'],
      items.map(({ model }) => [
        modelName(model),
        format(model.hopSamples / local.sampleRate * 1000, 2, ' ms'),
        format(model.hopP50Ms, 3, ' ms'),
        format(model.hopP99Ms, 3, ' ms'),
        format(model.alignmentSamples / local.sampleRate * 1000, 2, ' ms'),
      ]),
      'Per-hop timings and model alignment',
    )));
    panel.append(figure, detail);
    const order = [...items].sort((a, b) => a.run.rtf - b.run.rtf);
    if (order.length > 0) {
      const winner = order[0];
      const aboveScale = items.filter(({ run }) => run.clippedSamples > 0).map(({ model }) => modelName(model));
      const scores = items.filter((item) => item.run.siSdrDb !== null).sort((a, b) =>
        (b.run.siSdrDb ?? -Infinity) - (a.run.siSdrDb ?? -Infinity));
      const finding = metricSelect.value === 'quality' && scores[0]
        ? modelName(scores[0].model) + ' had the highest measured output SI-SDR in this condition.'
        : modelName(winner.model) + ' had the lowest measured processing cost in this condition.';
      const note = element('p', finding + (aboveScale.length
        ? ' Full-scale samples: ' + aboveScale.join(', ') + '.'
        : ' No model reached full scale on these clips.'), 'finding');
      mount('local-result').replaceChildren(panel, note);
    } else {
      mount('local-result').replaceChildren(element('p', 'No measured results for this condition.'));
    }
  }
  scenarioSelect.addEventListener('change', () => render(scenarioSelect.value));
  metricSelect.addEventListener('change', () => render(scenarioSelect.value));
  render(scenarioSelect.value);
}

function methodology(): void {
  const lines = [
    'The published quality sets do not include an RNNoise baseline. Compare native RNNoise with FastEnhancer only within the local experiment.',
    'Local data: ' + local.provenance.corpus + '. License: ' + local.provenance.license + '.',
    ...local.limitations,
    'A real-time factor below 1 is not a callback guarantee: RTS and Medium Speech v9 exceeded their 6.67 ms hop budget at p99 in this run.',
    'Keep the native default until listening tests and capture-to-playback timing on the target microphone justify a change.',
  ];
  const list = mount('limits');
  list.append(...lines.map((line) => element('li', line)));
  const sources = element('li');
  sources.append(source('Pinned speech sample', local.provenance.inputUrl), ' · ',
    source('LibriSpeech attribution and license', local.provenance.licenseUrl));
  list.append(sources);
}

summary();
publishedBars();
localSection();
methodology();
