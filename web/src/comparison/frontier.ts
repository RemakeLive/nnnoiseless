import models from './students.json';
import { disclosure, element, format, mount, source, table } from './ui';

type Model = typeof models[number];
const axes = {
  quality: { title: 'Noisy speech fidelity', unit: 'SI-SDR (dB)', low: 17, step: .25 },
  sig: { title: 'Room speech quality', unit: 'DNSMOS SIG', low: 2.4, step: .16 },
  ovrl: { title: 'Overall room quality', unit: 'DNSMOS OVRL', low: 1.8, step: .24 },
};
type Metric = keyof typeof axes;
const colors = ['#ee385e', '#8a51cb', '#008b7e', '#1463e3', '#dd6e05', '#39914e', '#526ab5', '#a34281', '#25232c', '#535454'];
const color = (m: Model) => colors[models.indexOf(m)];

function speed(m: Model) {
  return (m.name === 'RNNoise' ? '~' : '') + m.speed + '×';
}

function scatter() {
  const menu = document.querySelector<HTMLSelectElement>('#score')!;
  const plot = element('div', undefined, 'frontier-plot');
  const readout = element('p', undefined, 'frontier-readout');
  readout.setAttribute('aria-live', 'polite');
  const choices = element('div', undefined, 'frontier-choices');
  let metric: Metric = 'quality';
  let selected = models[0];
  let frontier: Model[] = [];
  const buttons = models.map(m => {
    const button = element('button', m.name);
    button.style.setProperty('--family', color(m));
    button.type = 'button';
    button.onclick = () => select(m);
    button.onfocus = () => select(m);
    choices.append(button);
    return button;
  });

  function select(model: Model) {
    selected = model;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(model === models[i])));
    plot.querySelectorAll('[data-model]').forEach(dot => {
      dot.classList.toggle('selected', dot.getAttribute('data-model')!.split('|').includes(model.name));
    });
    readout.textContent = [
      model.name, speed(model) + ' real time',
      model[metric] === null ? 'No published score' : format(model[metric], 2, ' ' + axes[metric].unit),
      model.mb + ' MB', model.latency + ' ms', model.params + ' parameters',
      model[metric] === null ? 'Unranked' : frontier.includes(model) ? 'Pareto frontier' : 'Off frontier',
    ].join(' · ');
  }

  function draw() {
    metric = menu.value as Metric;
    const axis = axes[metric];
    const points = models.flatMap(model => {
      const score = model[metric];
      return score === null ? [] : [{ model, score, cost: 1 / model.speed }];
    });
    const best = points.filter(a => !points.some(b =>
      b.cost <= a.cost && b.score >= a.score && (b.cost < a.cost || b.score > a.score)
    )).sort((a, b) => a.cost - b.cost);
    frontier = best.map(p => p.model);
    mount('score-title').textContent = axis.title + ' vs. CPU cost';
    mount('score-source').textContent = metric === 'quality' ? 'VoiceBank–DEMAND p257 · 431 files' : 'Reverberant speech · 48 rooms';
    mount('model-key').replaceChildren(...points.map(({ model }) => {
      const label = element('span', model.name);
      label.style.setProperty('--family', color(model));
      return label;
    }));
    const width = Math.max(260, plot.clientWidth);
    const small = width < 540;
    const left = small ? 40 : 70, right = width - 18, top = 35, bottom = small ? 320 : 366;
    const x = (cost: number) => left + (right - left) * Math.log(cost / .18) / Math.log(12 / .18);
    const y = (value: number) => bottom - (value - axis.low) / (6 * axis.step) * (bottom - top);
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + (bottom + 63));
    svg.setAttribute('aria-hidden', 'true');
    function add(tag: string, attrs: Record<string, string | number>, text?: string) {
      const node = document.createElementNS(ns, tag);
      for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
      if (text) node.textContent = text;
      svg.append(node);
      return node;
    }
    const mid = (bottom + top) / 2;
    add('rect', { x: left, y: mid, width: right - left, height: bottom - mid, fill: '#f8f9fa' });
    add('rect', { x: left, y: top, width: x(1) - left, height: mid - top, fill: '#def9e1' });
    add('text', { x: left, y: 18, class: 'axis-title' }, axis.unit + ' ↑');
    for (let i = 0; i <= 6; i++) {
      const value = axis.low + i * axis.step;
      add('line', { x1: left - 4, x2: right, y1: y(value), y2: y(value), class: 'mesh' });
      add('text', { x: left - 8, y: y(value) + 4, 'text-anchor': 'end' }, value.toFixed(2));
    }
    for (const value of small ? [.2, .5, 1, 2, 5, 10] : [.2, .3, .4, .5, .75, 1, 1.5, 2, 3, 4, 5, 7, 10]) {
      add('line', { x1: x(value), x2: x(value), y1: value === 1 ? top : bottom, y2: bottom + 5, stroke: '#acb5b3' });
      add('text', { x: x(value), y: bottom + 20, 'text-anchor': 'middle' }, value + 's');
    }
    add('text', { x: width / 2, y: bottom + 49, 'text-anchor': 'middle', class: 'axis-title' },
      small ? 'CPU seconds / audio second (log)' : 'CPU seconds per second of audio (log scale)');
    add('polyline', { points: best.map(p => x(p.cost) + ',' + y(p.score)).join(' '), class: 'pareto' });

    // Keep coincident rounded measurements at their true coordinates.
    for (const point of points) {
      const { model, score, cost } = point;
      const group = points.filter(p => p.score === score && p.cost === cost);
      if (group[0] !== point) continue;
      const cx = x(cost), cy = y(score);
      const label = group.map(p => p.model.name).join(' / ');
      const reference = model.name === 'Voice Isolator';
      const r = (small ? 3 : 4.5) + Math.sqrt(model.mb) * .48;
      const ring = best.includes(point);
      if (ring) add('circle', { cx, cy, r: r + 3, class: 'frontier-ring' });
      const dot = add('circle', { cx, cy, r, fill: color(model),
        'data-model': group.map(p => p.model.name).join('|') });
      if (group.length > 1) {
        add('path', { d: 'M' + cx + ' ' + (cy - r) + 'a' + r + ' ' + r + ' 0 0 1 0 ' + (2 * r),
          fill: color(group[1].model), 'pointer-events': 'none' });
      }
      const [dx, dy] = metric === 'quality'
        ? ({ tono9: [12, -15], sala75: [12, 12], mix90: [0, 33] }[model.name] ?? [12, 4])
        : ({ mix90: [0, 32], rts: [0, -16], tono9: [12, -5], sala75: [12, 9] }[model.name] ?? [12, 4]);
      const tx = reference ? cx - r - 8 : cx + dx;
      const ty = cy + (reference ? (small ? 25 : 4) : dy);
      const text = small ? label : label + '  ' + score.toFixed(2);
      const caption = add('text', { x: reference && small ? cx + r : tx, y: ty,
        'text-anchor': reference ? 'end' : 'start', class: 'point-name' }, text);
      for (const node of [dot, caption]) {
        const tip = document.createElementNS(ns, 'title');
        tip.textContent = label + ' · ' + cost.toFixed(3) + 's · ' + score + ' ' + axis.unit;
        node.append(tip);
        node.addEventListener('pointerenter', () => select(model));
        node.addEventListener('click', () => select(model));
      }
    }
    plot.replaceChildren(svg);
    select(selected);
  }
  mount('scatter').append(plot);
  mount('frontier-chart').append(choices, readout);
  menu.onchange = draw;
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
    source('Download ONNX models ↗', 'https://huggingface.co/melser/fastenhancer-students-onnx'),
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
