import { color, datasets, localReference, performanceTables, speed, type Model, type Platform } from './platforms';
import { disclosure, element, format, mount, source, table } from './ui';

const publishedRooms = datasets.reference.filter(m => m.sig !== null);
const models = [...datasets.reference, ...datasets.rust.filter(m => !datasets.reference.some(r => r.name === m.name))];

const axes = {
  quality: { title: 'Noisy speech fidelity', unit: 'SI-SDR (dB)' },
  narrow: { title: 'Speech fidelity at 16 kHz', unit: 'SI-SDR (dB)' },
  sig: { title: 'Room speech quality', unit: 'DNSMOS SIG' },
  ovrl: { title: 'Overall room quality', unit: 'DNSMOS OVRL' },
};
type Metric = keyof typeof axes;
const number = (value: number) => String(value);

function scatter() {
  const runtime = document.querySelector<HTMLSelectElement>('#platform')!;
  const menu = document.querySelector<HTMLSelectElement>('#score')!;
  const plot = element('div', undefined, 'frontier-plot');
  const readout = element('p', undefined, 'frontier-readout');
  readout.setAttribute('aria-live', 'polite');
  const choices = element('div', undefined, 'frontier-choices');
  let metric: Metric = 'quality';
  let selected: Model = models.find(m => m.name === 'Hush')!;
  let platform: Platform = 'rust';
  let active: Model[] = datasets.rust;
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
    selected = active.find(row => row.name === model.name) ?? active[0];
    model = selected;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(model.name === models[i].name)));
    plot.querySelectorAll('[data-model]').forEach(dot => {
      dot.classList.toggle('selected', dot.getAttribute('data-model')!.split('|').includes(model.name));
    });
    readout.textContent = [
      model.name, speed(model) + ' real time',
      format(model[metric]!, 2, ' ' + axes[metric].unit),
      platform !== 'reference' || (metric === 'quality' && localReference.has(model.name))
        ? 'Local score' : 'Published score',
      ...(model.wins && model.name !== 'RNNoise' && (metric === 'quality' || metric === 'narrow')
        ? [model.wins[metric === 'quality' ? 0 : 1] + '/431 wins vs. RNNoise'] : []),
      ...(model.ms === undefined ? [] : [format(model.ms, 1, ' ms per clip'), number(model.mib!) + ' MiB RSS']),
      number(model.mb) + ' MB', number(model.latency) + ' ms delay', model.params + ' parameters',
      frontier.includes(model) ? 'Pareto frontier' : 'Off frontier',
    ].join(' · ');
  }

  function draw() {
    platform = runtime.value as Platform;
    const reference = platform === 'reference';
    const narrow = menu.querySelector<HTMLOptionElement>('[value=narrow]')!;
    narrow.disabled = narrow.hidden = reference;
    if (reference && menu.value === 'narrow') menu.value = 'quality';
    metric = menu.value as Metric;
    const speech = metric === 'quality' || metric === 'narrow';
    active = reference && !speech ? publishedRooms : datasets[platform];
    buttons.forEach((button, i) => {
      button.hidden = !active.some(m => m.name === models[i].name);
    });
    const axis = axes[metric];
    const points = active.flatMap(model => {
      const score = model[metric];
      return score == null ? [] : [{ model, score, cost: 1 / model.speed }];
    });
    const best = points.filter(a => !points.some(b =>
      b.cost <= a.cost && b.score >= a.score && (b.cost < a.cost || b.score > a.score)
    )).sort((a, b) => a.cost - b.cost);
    frontier = best.map(p => p.model);
    mount('score-title').textContent = axis.title + ' vs. CPU cost';
    mount('score-source').textContent = speech
      ? 'VoiceBank–DEMAND p257 · 431 ' + 'files' + (reference ? ' · 6 published + 4 local' : '')
      : reference ? 'Published · 48 rooms' : 'Local · 12 simulated rooms';
    mount('platform-source').textContent = reference
      ? 'Xeon 8259CL · RNNoise speed estimated'
      : runtime.selectedOptions[0].text + ' · Median of 3 runs';
    mount('model-key').replaceChildren(...points.map(({ model }) => {
      const label = element('span', model.name);
      if (reference && speech && localReference.has(model.name)) label.append(element('small', 'local'));
      label.style.setProperty('--family', color(model));
      return label;
    }));
    const width = Math.max(260, plot.clientWidth);
    const small = width < 540;
    const left = small ? 40 : 70, right = width - 20, top = 35, bottom = small ? 390 : 366;
    const costs = points.map(p => p.cost);
    const minCost = Math.min(...costs, 1) / 1.25;
    const maxCost = Math.max(...costs, 1) * 1.25;
    const x = (cost: number) => left + (right - left) * Math.log(cost / minCost) / Math.log(maxCost / minCost);
    const values = points.map(p => p.score);
    const min = Math.min(...values), max = Math.max(...values);
    const step = speech ? 1 : max - min > .65 ? .2 : .1;
    const low = Math.floor(min / step - .15) * step;
    const high = Math.ceil(max / step + .15) * step;
    const y = (value: number) => bottom - (value - low) / (high - low) * (bottom - top);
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
    for (let i = 0; i <= Math.round((high - low) / step); i++) {
      const value = low + i * step;
      add('line', { x1: left - 4, x2: right, y1: y(value), y2: y(value), class: 'mesh' });
      add('text', { x: left - 8, y: y(value) + 4, 'text-anchor': 'end' }, format(value, 2));
    }
    let lastTick = -Infinity;
    for (const value of [.001, .002, .003, .005, .01, .02, .03, .05, .1, .2, .3, .5, 1, 2, 3, 5, 10, 20]) {
      if (value < minCost || value > maxCost) continue;
      if (value !== 1 && (x(value) - lastTick < 44 || Math.abs(x(value) - x(1)) < 38)) continue;
      lastTick = x(value);
      add('line', { x1: x(value), x2: x(value), y1: value === 1 ? top : bottom, y2: bottom + 5, stroke: '#acb5b3' });
      add('text', { x: x(value), y: bottom + 20, 'text-anchor': 'middle' }, number(value) + 's');
    }
    add('text', { x: width / 2, y: bottom + 49, 'text-anchor': 'middle', class: 'axis-title' },
      small ? 'Seconds / audio second (log)' : 'Processing seconds per second of audio (log scale)');
    add('polyline', { points: best.map(p => x(p.cost) + ',' + y(p.score)).join(' '), class: 'pareto' });

    // Reserve space for every point before placing labels, especially near
    // the high-scoring group where several models have identical throughput.
    plot.replaceChildren(svg);
    const occupied = points.map(p => ({ x: x(p.cost) - 8, y: y(p.score) - 8, width: 16, height: 16 }));

    // Keep coincident rounded measurements at their true coordinates.
    for (const point of points) {
      const { model, score, cost } = point;
      const group = points.filter(p => p.score === score && p.cost === cost);
      if (group[0] !== point) continue;
      const cx = x(cost), cy = y(score);
      const label = group.map(p => p.model.name).join(' / ');
      const r = (small ? 3 : 4.5) + Math.sqrt(model.mb) * .48;
      const ring = best.includes(point);
      if (ring) add('circle', { cx, cy, r: r + 3, class: 'frontier-ring' });
      // At this scale the two leading scores can be less than two pixels
      // apart. Keep both centers exact and expose the upper marker's color.
      const overlaps = points.some(p => p.cost === cost && p.score > score && cy - y(p.score) < r);
      const dot = add('circle', { cx, cy, r: overlaps ? r * .65 : r, fill: color(model),
        'data-model': group.map(p => p.model.name).join('|') });
      if (group.length > 1) {
        add('path', { d: 'M' + cx + ' ' + (cy - r) + 'a' + r + ' ' + r + ' 0 0 1 0 ' + (2 * r),
          fill: color(group[1].model), 'pointer-events': 'none' });
      }
      const text = small ? label : label + '  ' + format(score, 2);
      const caption = add('text', { class: 'point-name' }, text) as SVGTextElement;
      const w = caption.getComputedTextLength();
      const gap = r + 7;
      const centered = Math.min(right - w, Math.max(left, cx - w / 2));
      const candidates = [cx + gap, cx - gap - w, centered];
      let placed = false;
      for (let step = 0; step < 36 && !placed; step++) {
        const ty = cy + 4 + Math.ceil(step / 2) * (step % 2 ? -18 : 18);
        for (const tx of candidates) {
          if (tx < left || tx + w > right || ty < top + 12 || ty > bottom - 4) continue;
          caption.setAttribute('x', String(tx));
          caption.setAttribute('y', String(ty));
          const box = caption.getBBox();
          if (occupied.some(b => b.x < box.x + box.width + 3 && b.x + b.width + 3 > box.x &&
              b.y < box.y + box.height + 1 && b.y + b.height + 1 > box.y)) continue;
          occupied.push(box);
          if (step > 0) {
            const line = add('line', { x1: cx, y1: cy, x2: Math.max(tx, Math.min(tx + w, cx)), y2: ty - 4,
              stroke: color(model), 'stroke-opacity': .55, 'pointer-events': 'none' });
            svg.insertBefore(line, dot);
          }
          placed = true;
          break;
        }
      }
      for (const node of [dot, caption]) {
        const tip = document.createElementNS(ns, 'title');
        tip.textContent = label + ' · ' + format(cost, 3) + 's · ' + number(score) + ' ' + axis.unit;
        node.append(tip);
        node.addEventListener('pointerenter', () => select(model));
        node.addEventListener('click', () => select(model));
      }
    }
    select(selected);
  }
  mount('scatter').append(plot);
  mount('frontier-chart').append(choices, readout);
  runtime.onchange = () => {
    draw();
    bars(platform);
  };
  menu.onchange = draw;
  bars(runtime.value as Platform);
  draw();
  void document.fonts.ready.then(draw);
  new ResizeObserver(draw).observe(plot);
}

const metrics = [
  ['quality', 'Noisy speech', 'dB', true], ['speed', 'CPU throughput', '× real time', true],
  ['narrow', 'Speech at 16 kHz', 'dB', true],
  ['ms', 'Time per clip', 'ms', false],
  ['mib', 'Peak RSS', 'MiB', false],
  ['latency', 'Algorithmic latency', 'ms', false], ['tail', 'Late echo', 'RMS × 10⁻⁶', false],
  ['pause', 'Noise in pauses', 'RMS × 10⁻⁶', false], ['clean', 'Clean speech', 'dB', true],
  ['sig', 'Room speech', 'DNSMOS SIG', true], ['ovrl', 'Room overall', 'DNSMOS OVRL', true],
  ['clip', 'Clipping', 'samples', false], ['mb', 'Model size', 'MB', false],
] as const;

function bars(platform: Platform) {
  mount('dimensions').replaceChildren();
  mount('dimension-source').textContent = platform === 'reference'
    ? 'Xeon reference. Only reported measurements are shown. Green marks the best scores, including ties.'
    : 'BC-250 · ' + (platform === 'rust' ? 'Rust' : 'WebAssembly') + ' · 12 simulated rooms. Green marks the best scores, including ties.';

  for (const [key, name, unit, higher] of metrics) {
    const card = element('article', undefined, 'dimension');
    card.dataset.metric = key;
    // Size and late echo span three orders of magnitude. Give both a labelled,
    // positive baseline so small differences remain visible.
    const floor = key === 'tail' ? 1e-6 : key === 'mb' ? 0.05 : 0;
    const scale = floor ? (key === 'tail' ? ' · log from 1' : ' · log from 0.05') : '';
    card.append(element('h4', name), element('p', unit + ' · ' + (higher ? 'higher is better' : 'lower is better') + scale));
    const rows = platform === 'reference' && !['quality', 'speed', 'latency', 'mb'].includes(key)
      ? publishedRooms : datasets[platform];
    const entries = rows.flatMap(m => {
      const value = m[key];
      return value == null ? [] : [{ m, value }];
    }).sort((a, b) => higher ? b.value - a.value : a.value - b.value);
    if (!entries.length) continue;
    const max = Math.max(...entries.map(e => e.value));
    for (const { m, value } of entries) {
      const row = element('div', undefined, 'dimension-row');
      const best = value === entries[0].value;
      const bar = element('span', undefined, 'dimension-bar');
      const ratio = floor ? Math.log(Math.max(value, floor) / floor) / Math.log(max / floor) : max ? value / max : 0;
      bar.style.width = ratio * 100 + '%';
      const label = element('span', m.name);
      if (best) {
        row.classList.add('best');
        label.append(element('span', ' · best', 'sr-only'));
      }
      const scaled = key === 'tail' || key === 'pause' ? +(value * 1e6).toFixed(1) : key === 'ms' ? +value.toFixed(1) : value;
      row.append(label, bar, element('span', key === 'speed' ? speed(m) : number(scaled)));
      card.append(row);
    }
    mount('dimensions').append(card);
  }
}

export function publishedComparison() {
  scatter();
  const repo = 'https://github.com/hernan-lc/fastenhancer-students/blob/39c341edfb2421464078110bf912e22dcb89bd4b/';
  const docs = repo + 'docs/';
  mount('research-links').append(
    source('Download ONNX models ↗', 'https://huggingface.co/melser/fastenhancer-students-onnx'),
    source('Local results and method ↗', 'https://github.com/nglmercer/nnnoiseless/blob/main/docs/benchmarks/README.md'),
    source('Published data ↗', 'https://github.com/nglmercer/nnnoiseless/issues/14'),
    source('CPU and weights ↗', repo + 'README.md'),
    source('431 speech files ↗', docs + 'strict-p257-tono9.json'),
    source('Room tests ↗', docs + 'informe-iter3-tono9.md'),
    source('Perceptual limits ↗', docs + 'informe-iter4-limite-perceptual.md'),
  );
  const details = element('div', undefined, 'score-tables');
  details.append(performanceTables());
  details.append(element('h4', 'Xeon reference · 431 files'), table(
    ['Model', 'SI-SDR (dB)', 'Score source', 'Throughput', 'Latency', 'Parameters', 'Size'],
    datasets.reference.map(m => [m.name, format(m.quality, 2), localReference.has(m.name) ? 'Local' : 'Published',
      speed(m), number(m.latency) + ' ms', m.params, number(m.mb) + ' MB']),
    'Speech fidelity and CPU reference',
  ));
  for (const rows of [datasets.rust, publishedRooms]) {
    const local = rows === datasets.rust;
    const title = local ? 'Local · 12 simulated rooms' : 'Published · 48 DNSMOS cases and 140 echo cases';
    details.append(element('h4', title), table(
      ['Model', 'Late echo (RMS)', 'Noise in pauses (RMS)', 'Clean speech (dB)', 'DNSMOS SIG', 'DNSMOS OVRL', 'Clipped samples'],
      rows.map(m => [m.name, number(m.tail!), m.pause === null ? 'Unreported' : number(m.pause!),
        format(m.clean, 2), format(m.sig, 2), format(m.ovrl, 2), number(m.clip!)]), title,
    ));
  }
  mount('frontier-chart').append(disclosure('All reported values', details));
}
