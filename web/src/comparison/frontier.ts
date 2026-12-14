import models from './students.json';
import { disclosure, element, format, mount, source, table } from './ui';

type Model = typeof models[number];
type Scored = Model & { quality: number };
const scored = models.filter((m): m is Scored => m.quality !== null);
const frontier = scored.filter(a => !scored.some(b =>
  b.speed >= a.speed && b.quality >= a.quality && (b.speed > a.speed || b.quality > a.quality)
)).sort((a, b) => a.speed - b.speed);

function family(model: Model) {
  if (model.name === 'Voice Isolator') return 'reference';
  if (model.name === 'RNNoise') return 'baseline';
  return 'student';
}

function speed(m: Model) {
  return (family(m) === 'baseline' ? '~' : '') + m.speed + '×';
}

function scatter() {
  const plot = element('div', undefined, 'frontier-plot');
  const readout = element('p', undefined, 'frontier-readout');
  readout.setAttribute('aria-live', 'polite');
  const choices = element('div', undefined, 'frontier-choices');
  const buttons = models.map(m => {
    const button = element('button', m.name, family(m));
    button.type = 'button';
    button.onclick = () => select(m);
    button.onfocus = () => select(m);
    choices.append(button);
    return button;
  });
  let selected = models[0];
  function select(model: Model) {
    selected = model;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(model === models[i])));
    plot.querySelectorAll('[data-model]').forEach(dot => {
      dot.classList.toggle('selected', dot.getAttribute('data-model')!.split('|').includes(model.name));
    });
    readout.textContent = [
      model.name, speed(model) + ' real time',
      model.quality === null ? 'No p257 score' : format(model.quality, 2, ' dB p257'),
      model.mb + ' MB', model.latency + ' ms', model.params + ' parameters',
      model.quality === null ? 'Unranked' : frontier.some(f => f === model) ? 'Pareto frontier' : 'Off frontier',
    ].join(' · ');
  }

  function draw() {
    const width = Math.max(252, plot.clientWidth);
    const right = width - 23;
    const x = (v: number) => 42 + (right - 42) * Math.log10(v / 0.1) / Math.log10(300);
    const y = (v: number) => 264 - (v - 17) * 156;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + width + ' 322');
    svg.setAttribute('aria-hidden', 'true');
    function add(tag: string, attrs: Record<string, string | number>, text?: string) {
      const node = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
      if (text) node.textContent = text;
      svg.append(node);
      return node;
    }
    add('text', { x: 0, y: 13 }, '↑ p257 SI-SDR (dB)');
    for (const value of [17, 17.4, 17.8, 18.2, 18.4]) {
      add('line', { x1: 42, x2: right, y1: y(value), y2: y(value), class: 'plot-grid' });
      add('text', { x: 34, y: y(value) + 4, 'text-anchor': 'end' }, value.toFixed(1));
    }
    for (const value of [0.1, 0.3, 1, 3, 10, 30]) {
      add('line', { x1: x(value), x2: x(value), y1: 33, y2: 264, class: value === 1 ? 'plot-zero' : 'plot-grid' });
      add('text', { x: x(value), y: 284, 'text-anchor': 'middle' }, value + '×');
    }
    add('text', { x: width / 2, y: 311, 'text-anchor': 'middle' }, 'Speed vs real time (log scale) →');
    // Show the boundary of the dominated region, including the two outer rays.
    let path = 'M42 ' + y(frontier[0].quality);
    for (const m of frontier) path += ' V' + y(m.quality) + ' H' + x(m.speed);
    add('path', { d: path + ' V264', class: 'pareto' });

    // At published precision mix90 and v9 coincide. Share a marker without jittering the data.
    const offsets: Record<string, number[]> = {
      tono9: [-18, -12], sala75: [-16, 30], mix90: [13, 26], rts: [14, 4], 'Voice Isolator': [0, 46],
    };
    for (const m of scored) {
      const group = scored.filter(p => p.speed === m.speed && p.quality === m.quality);
      if (group[0] !== m) continue;
      const cx = x(m.speed), cy = y(m.quality);
      const [dx, dy] = offsets[m.name] ?? [12, 0];
      const label = group.map(p => p.name).join(' / ');
      add('line', { x1: cx, x2: cx + dx, y1: cy, y2: cy + dy, stroke: '#716c60' });
      const r = 1.8 + Math.sqrt(m.mb);
      if (frontier.includes(m)) {
        add('circle', { cx, cy, r: r + 2.5, class: 'frontier-ring' });
      }
      const dot = add('circle', { cx, cy, r, class: family(m),
        'data-model': group.map(p => p.name).join('|') });
      const caption = add('text', { x: cx + dx, y: cy + dy + 4, 'text-anchor': dx < 0 ? 'end' : 'start', class: 'point-name' }, label);
      for (const node of [dot, caption]) {
        const tip = document.createElementNS(ns, 'title');
        tip.textContent = label + ' · ' + speed(m) + ' · ' + m.quality + ' dB · ' + m.mb + ' MB';
        node.append(tip);
        node.addEventListener('pointerenter', () => select(m));
        node.addEventListener('click', () => select(m));
      }
    }
    plot.replaceChildren(svg);
    select(selected);
  }
  mount('frontier-chart').append(plot, choices, readout);
  draw();
  new ResizeObserver(draw).observe(plot);
}

const metrics = [
  ['quality', 'Noisy speech', 'dB', true], ['speed', 'CPU throughput', '× real time', true],
  ['latency', 'Algorithmic latency', 'ms', false], ['tail', 'Late echo', 'RMS × 10⁻⁶', false],
  ['pause', 'Noise in pauses', 'RMS × 10⁻⁶', false], ['clean', 'Clean speech', 'dB', true],
  ['sig', 'Room speech', 'DNSMOS SIG', true], ['ovrl', 'Room overall', 'DNSMOS OVRL', true],
  ['clip', 'Clipping', 'samples', false], ['mb', 'Model size', 'MB', false],
] as const;

function bars() {
  for (const [key, name, unit, higher] of metrics) {
    const card = element('article', undefined, 'dimension');
    card.dataset.metric = key;
    // Size and late echo span three orders of magnitude. Give both a labelled,
    // positive baseline so small differences remain visible.
    const floor = key === 'tail' ? 1e-6 : key === 'mb' ? 0.1 : 0;
    const scale = floor ? (key === 'tail' ? ' · log from 1' : ' · log from 0.1') : '';
    card.append(element('h4', name), element('p', unit + ' · ' + (higher ? 'higher' : 'lower') + ' is better' + scale));
    const entries = models.flatMap(m => {
      const value = m[key];
      return value === null ? [] : [{ m, value }];
    }).sort((a, b) => higher ? b.value - a.value : a.value - b.value);
    const max = Math.max(...entries.map(e => e.value));
    for (const { m, value } of entries) {
      const row = element('div', undefined, 'dimension-row');
      const best = value === entries[0].value;
      const bar = element('span', undefined, 'dimension-bar');
      const ratio = floor ? Math.log(value / floor) / Math.log(max / floor) : max ? value / max : 0;
      bar.style.width = ratio * 100 + '%';
      const label = element('span', m.name);
      if (best) {
        row.classList.add('best');
        label.append(element('span', ' · best', 'sr-only'));
      }
      const scaled = key === 'tail' || key === 'pause' ? +(value * 1e6).toFixed(1) : value;
      row.append(label, bar, element('span', key === 'speed' ? speed(m) : String(scaled)));
      card.append(row);
    }
    mount('dimensions').append(card);
  }
}

export function publishedComparison() {
  scatter();
  bars();
  const repo = 'https://github.com/hernan-lc/fastenhancer-students/blob/39c341edfb2421464078110bf912e22dcb89bd4b/';
  const docs = repo + 'docs/';
  mount('research-links').append(
    source('Benchmark data ↗', 'https://github.com/nglmercer/nnnoiseless/issues/14'),
    source('CPU and weights ↗', repo + 'README.md'),
    source('431 speech files ↗', docs + 'strict-p257-tono9.json'),
    source('Room tests ↗', docs + 'informe-iter3-tono9.md'),
    source('Perceptual limits ↗', docs + 'informe-iter4-limite-perceptual.md'),
  );
  mount('frontier-chart').append(disclosure('All reported values', table(
    ['Model', 'Parameters', ...metrics.map(([, name, unit]) => name + ' (' + unit.replace(' × 10⁻⁶', '') + ')')],
    models.map(m => [m.name, m.params, ...metrics.map(([key]) => key === 'speed' ? speed(m) : String(m[key] ?? '—'))]),
    'Published model measurements',
  )));
}
