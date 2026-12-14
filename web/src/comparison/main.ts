import { publishedComparison } from './frontier';
import './style.css';
import evidence from './published.json';
import local from './bc250.json';
import { chart, type ChartRow } from './chart';
import { tradeoffChart } from './tradeoff';
import { drawIllustrativeSignal } from './graphics';
import { disclosure, element, format, mount, signed, source, table } from './ui';

const { validation, reverberation } = evidence;
type Model = (typeof local.models)[number];
type Run = Model['results'][number];
type Row = { model: Model; run: Run };
const names: Record<string, string> = {
  rnnoise: 'RNNoise (default)', 'medium-speech-v9': 'Medium Speech v9', rts: 'RTS', dry: 'Dry',
};
const modelName = ({ id, label }: Model) => names[id] ?? label;
const tones: Record<string, ChartRow['tone']> = {
  rnnoise: 'reference', vi: 'reference', input: 'input', rts: 'rts', dry: 'dry',
};

const motions = matchMedia('(prefers-reduced-motion: reduce)');
let motion: ReturnType<typeof import('./motion').createMotion> | undefined;
let previousPlot: Element | undefined;

function drawWhenVisible(root: Element): void {
  if (typeof IntersectionObserver !== 'function') { motion?.draw(root); return; }
  const observer = new IntersectionObserver((entries) => {
    if (!entries.some(({ isIntersecting }) => isIntersecting)) return;
    observer.disconnect();
    motion?.draw(root);
  }, { threshold: 0.15 });
  observer.observe(root);
}

function summary(): void {
  const data = [
    [String(local.models.length), 'Local models', 'RNNoise + 3 FastEnhancer variants'],
    [String(local.scenarios.length), 'Local conditions', 'Clean, fan, keyboard and room'],
    [String(validation.clips), 'Published samples', 'VoiceBank–DEMAND p257'],
  ];
  const nodes = data.map(([value, title, description]) => {
    const article = element('article', undefined, 'sample-cell');
    article.append(element('strong', value), element('h2', title), element('p', description));
    return article;
  });
  mount('summary').append(...nodes);
}

function evidenceHead(number: string, id: string, title: string, description: string): HTMLElement {
  const header = element('header');
  const h = element('h3', title);
  h.id = id;
  header.append(element('p', number, 'kicker evidence-kicker'), h, element('p', description, 'evidence-meta'));
  return header;
}

function publishedBars(): void {
  const voice = mount('validation');
  const echo = mount('reverberation');
  const paired = validation.pairedV9VsVoiceIsolator;
  voice.append(
    evidenceHead('A / VoiceBank–DEMAND p257', 'speech-title', 'Noisy speech fidelity', validation.clips + ' files · mean SI-SDR · higher is better'),
    chart(validation.rows.map((r) => ({ label: r.label, value: r.mean, display: format(r.mean, 2, ' dB'), tone: tones[r.id] })), 'Published mean speech fidelity', 20, 'dB'),
    element('p', 'Medium Speech v9 averaged ' + signed(paired.mean, 3) + ' over streaming Voice Isolator (95% interval: ' + paired.ci95.map((x) => format(x, 3)).join(' to ') + ' dB).', 'evidence-note'),
    disclosure('Speech scores table', table(
      ['Model', 'Mean', 'P5', 'Median'],
      validation.rows.map((r) => [r.label, format(r.mean, 2, ' dB'), format(r.p5, 2, ' dB'), format(r.median, 2, ' dB')]),
      'Published speech quality summary',
    )),
    source('Per-file results ↗', validation.source),
  );
  echo.append(
    evidenceHead('B / Reported internal set', 'echo-title', 'Residual room echo', reverberation.cases + ' cases · late-tail RMS · lower is better'),
    chart(reverberation.rows.map((r) => ({ label: r.label, value: r.tailRms, display: format(r.tailRms, 5), tone: tones[r.id] })), 'Reported late-tail RMS', 0.006, 'RMS'),
    element('p', 'RTS left more tail than Dry but had no full-scale samples in this set. That is not a clipping guarantee.', 'evidence-note'),
    disclosure('Reverberation scores table', table(
      ['Model', 'Tail RMS', 'Direct-speech gain', 'Clean SI-SDR', 'Full-scale samples'],
      reverberation.rows.map((r) => [r.label, format(r.tailRms, 5), signed(r.dryGain), format(r.cleanSisdR, 2, ' dB'), String(r.clipped)]),
      'Reported reverberation summary',
    )),
    source('Original model report ↗', reverberation.source),
  );
}

const metrics = {
  rtf: { name: 'Real-time factor', test: 'Lower is faster · 1.0 = audio duration', unit: 'RTF', scale: 1,
    read: (r: Run) => r.rtf, display: (v: number | null) => format(v, 3), higher: false },
  quality: { name: 'Output speech fidelity', test: 'Higher is better · absolute SI-SDR', unit: 'dB', scale: 10,
    read: (r: Run) => r.siSdrDb, display: (v: number | null) => format(v, 2, ' dB'), higher: true },
  gain: { name: 'Speech quality change', test: 'Compared with unprocessed input · higher is better', unit: 'dB', scale: 5,
    read: (r: Run) => r.deltaSiSdrDb, display: (v: number | null) => signed(v), higher: true },
} as const;
type Metric = keyof typeof metrics | 'tradeoff';
const tradeoffTitle = 'Speed vs. speech fidelity';

function chartView(items: Row[], metric: Metric, condition: string): [HTMLElement, string] {
  const figure = element('div', undefined, 'local-chart');
  const chartHeader = element('header', undefined, 'chart-header');
  const copy = element('div');
  copy.append(element('h3', metric === 'tradeoff' ? tradeoffTitle : metrics[metric].name),
    element('p', metric === 'tradeoff' ? 'Top left is fastest and highest-scoring · logarithmic speed axis' : metrics[metric].test));
  chartHeader.append(copy, element('span', condition, 'condition-tag'));
  figure.append(chartHeader);
  if (metric === 'tradeoff') {
    figure.append(tradeoffChart(items.map(({ model, run }) => ({
      label: modelName(model), rtf: run.rtf, quality: run.siSdrDb, tone: tones[model.id],
    }))));
    return [figure, 'Compare processing cost and output SI-SDR for ' + condition + '.'];
  }
  const spec = metrics[metric];
  const chartRows: ChartRow[] = items.map(({ model, run }) => {
    const value = spec.read(run);
    return { label: modelName(model), value, display: spec.display(value), tone: tones[model.id] };
  });
  const ranked = chartRows.filter((r): r is ChartRow & { value: number } => r.value != null)
    .sort((a, b) => spec.higher ? b.value - a.value : a.value - b.value);
  if (ranked.length) {
    figure.append(chart(chartRows, spec.name + ' · ' + condition, spec.scale, spec.unit, metric === 'rtf'));
  } else {
    figure.append(element('p', 'No finite difference is available: the original clean input is the reference itself. Choose an added-noise condition to measure change.', 'empty-chart'));
  }
  const best = ranked[0];
  const finding = best ? best.label + (ranked[1]?.value === best.value ? ' tied for the best result (' : ' led this condition (') +
    best.display + (metric === 'rtf' ? ' RTF' : '') + ').' : 'Change is not available for ' + condition + '.';
  const note = element('div', undefined, 'finding');
  note.append(element('span', 'IN THIS TEST', 'kicker'), element('p', finding));
  figure.append(note);
  return [figure, finding];
}

function localSection(): void {
  const scenarioSelect = document.querySelector<HTMLSelectElement>('#scenario')!;
  const metricSelect = document.querySelector<HTMLSelectElement>('#metric')!;
  const result = mount('local-result');
  const status = mount('chart-status');
  for (const scenario of local.scenarios) scenarioSelect.add(new Option(scenario.label, scenario.id));
  if (local.scenarios.some((s) => s.id === 'fan')) scenarioSelect.value = 'fan';
  mount('local-subtitle').textContent = local.provenance.cpu + ' · ' + local.sampleRate / 1000 +
    ' kHz mono · ' + local.repeats + ' timed passes per clip. Added noise and reverberation are simulated.';

  function render(announce = true): void {
    const metric = metricSelect.value as Metric;
    const condition = scenarioSelect.selectedOptions[0].label;
    const items = local.models.flatMap((model) => {
      const run = model.results.find((r) => r.scenario === scenarioSelect.value);
      return run ? [{ model, run }] : [];
    });
    const open = Array.from(result.querySelectorAll('details'), (d) => d.open);
    const [figure, finding] = chartView(items, metric, condition);
    const measurements = disclosure('Exact measurements', table(
      ['Model', 'RTF', 'Run time', 'SI-SDR', 'Change vs. input', 'Full-scale samples'],
      items.map(({ model, run }) => [modelName(model), format(run.rtf, 4), format(run.elapsedMs, 1, ' ms'),
        format(run.siSdrDb, 2, ' dB'), signed(run.deltaSiSdrDb), String(run.clippedSamples)]),
      'Detailed local measurements',
    ));
    const timeDetails = element('div');
    timeDetails.append(element('p', 'Hop p50 and p99 pool all test conditions and timed passes.', 'timing-note'), table(
      ['Model', 'Hop', 'Hop p50', 'Hop p99', 'Alignment delay'],
      items.map(({ model }) => [modelName(model), format(model.hopSamples / local.sampleRate * 1000, 2, ' ms'),
        format(model.hopP50Ms, 3, ' ms'), format(model.hopP99Ms, 3, ' ms'),
        format(model.alignmentSamples / local.sampleRate * 1000, 2, ' ms')]),
      'Per-hop timings and model alignment',
    ));
    const frames = disclosure('Frame timing and alignment', timeDetails);
    [measurements.open, frames.open] = [open[0] ?? false, open[1] ?? false];
    const details = element('div', undefined, 'local-drawers');
    details.append(measurements, frames);
    if (previousPlot) motion?.cancel(previousPlot);
    previousPlot = figure;
    result.replaceChildren(figure, details);
    if (announce) {
      status.textContent = condition + '. ' + (metric === 'tradeoff' ? tradeoffTitle : metrics[metric].name) + '. ' + finding;
      motion?.draw(figure);
    }
  }

  scenarioSelect.addEventListener('change', () => render());
  metricSelect.addEventListener('change', () => render());
  render(false);
}

function methodology(): void {
  const limits = mount('limits');
  const p99 = local.models.filter((m) => m.hopP99Ms != null && m.hopP99Ms > m.hopSamples / local.sampleRate * 1000)
    .map(modelName).join(' and ');
  const cpuCount = local.provenance.cpuAffinity.length;
  const affinity = cpuCount === 1 ? 'one logical CPU' : cpuCount + ' allowed logical CPUs';
  const entries = [
    ['Comparable within this page', 'Local tests use the same four LibriSpeech utterances from one speaker across all four models. The separate published tests do not include RNNoise.'],
    ['Not capture-to-playback', p99 ? p99 + ' exceeded their hop budget at p99 in this run, even though the reported median RTFs are below 1.0.' : 'Throughput does not establish a microphone-to-speaker latency guarantee.'],
    ['Reproducible, not representative', 'The ' + local.provenance.cpu + ' run used ' + affinity + '. There was no microphone capture, device playback or listening panel. “—” means unavailable or not applicable.'],
  ];
  for (const [title, description] of entries) {
    const li = element('li');
    li.append(element('h3', title), element('p', description));
    limits.append(li);
  }
  const links = element('li', undefined, 'source-cell');
  links.append(element('h3', 'Source material'), source('Pinned speech sample ↗', local.provenance.inputUrl),
    source('LibriSpeech attribution ↗', local.provenance.licenseUrl), element('p', 'CC BY 4.0'));
  limits.append(links);
}

drawIllustrativeSignal();
summary();
publishedComparison();
localSection();
publishedBars();
methodology();

async function startMotion(): Promise<void> {
  if (motions.matches || motion) return;
  const { createMotion } = await import('./motion');
  if (motions.matches || motion) return;
  motion = createMotion();
  motion.intro();
  const plot = previousPlot;
  if (plot) drawWhenVisible(plot);
  for (const card of document.querySelectorAll('.evidence-card')) drawWhenVisible(card);
}
void startMotion().catch(() => { /* The complete static experience still works. */ });
motions.addEventListener('change', () => {
  if (!motions.matches) void startMotion().catch(() => {});
});
