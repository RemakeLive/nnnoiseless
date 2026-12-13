import { element, format } from './ui';

export type Point = { label: string; rtf: number; quality: number | null; tone?: string };

const SVG = 'http://www.w3.org/2000/svg';
const scale = { width: 500, height: 222, left: 52, right: 482, top: 15, bottom: 182 };

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, text?: string) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  if (text) node.textContent = text;
  return node;
}

export function tradeoffChart(points: Point[]): HTMLElement {
  const visible = points.filter((p): p is Point & { quality: number } => p.quality !== null && p.rtf > 0);
  if (!visible.length) return element('p', 'No paired speed and quality measurements are available for this condition.', 'empty-chart');
  const { width, height, left, right, top, bottom } = scale;
  const minLog = Math.min(-2, Math.floor(Math.log10(Math.min(...visible.map(p => p.rtf)))));
  const maxLog = Math.max(0, Math.ceil(Math.log10(Math.max(...visible.map(p => p.rtf)))));
  const minY = Math.floor(Math.min(0, ...visible.map(p => p.quality)) / 10) * 10;
  const maxY = Math.ceil(Math.max(10, ...visible.map(p => p.quality)) / 10) * 10;
  const x = (value: number) => left + (Math.log10(value) - minLog) / (maxLog - minLog) * (right - left);
  const y = (value: number) => bottom - (value - minY) / (maxY - minY) * (bottom - top);
  const plot = svg('svg', { viewBox: `0 0 ${width} ${height}`, class: 'tradeoff-svg', 'aria-hidden': 'true' });
  for (let exponent = minLog; exponent <= maxLog; exponent += 1) {
    const value = 10 ** exponent;
    plot.append(svg('line', { x1: x(value), y1: top, x2: x(value), y2: bottom, class: 'plot-grid' }),
      svg('text', { x: x(value), y: bottom + 17, 'text-anchor': 'middle' }, String(value)));
  }
  for (let value = minY; value <= maxY; value += 10) {
    plot.append(svg('line', { x1: left, y1: y(value), x2: right, y2: y(value), class: value === 0 ? 'plot-zero' : 'plot-grid' }),
      svg('text', { x: left - 9, y: y(value) + 4, 'text-anchor': 'end' }, format(value, 0)));
  }
  plot.append(svg('text', { x: (left + right) / 2, y: height - 5, 'text-anchor': 'middle' }, '← Faster · RTF (log scale)'),
    svg('text', { transform: `translate(12,${(top + bottom) / 2}) rotate(-90)`, 'text-anchor': 'middle' }, '↑ Better · SI-SDR (dB)'));

  const frame = element('div', undefined, 'tradeoff');
  const legend = element('ol', undefined, 'plot-key');
  legend.setAttribute('aria-label', 'Plotted measurements');
  const readout = element('p', 'Select a model to highlight its marker.', 'plot-readout');
  readout.setAttribute('aria-live', 'polite');
  const entries: { marker: SVGGElement; button: HTMLButtonElement }[] = [];
  const coordinates = visible.map(p => ({ x: x(p.rtf), y: y(p.quality) }));
  const loupe = svg('g', { class: 'plot-loupe' });

  function showLoupe(index: number): void {
    loupe.replaceChildren();
    const origin = coordinates[index];
    const neighbors = coordinates.flatMap((point, i) => {
      const dx = point.x - origin.x, dy = point.y - origin.y;
      return Math.hypot(dx, dy) < 25 ? [{ i, dx, dy }] : [];
    });
    if (neighbors.length < 2) return;

    const center = (left + right) / 2;
    const opposite = origin.x > center ? [137, center, 396] : [396, center, 137];
    const box = { top: 20, width: 152, height: 136 };
    const clearance = 14;
    const positions = opposite.map(cx => ({
      cx,
      covered: coordinates.filter(point =>
        Math.abs(point.x - cx) < box.width / 2 + clearance &&
        point.y > box.top - clearance && point.y < box.top + box.height + clearance
      ).length,
    }));
    const centerX = positions.reduce((best, p) => p.covered < best.covered ? p : best).cx;
    const pad = 16;
    const labelHeight = 24;
    const minX = Math.min(...neighbors.map(n => n.dx)), maxX = Math.max(...neighbors.map(n => n.dx));
    const minY = Math.min(...neighbors.map(n => n.dy)), maxY = Math.max(...neighbors.map(n => n.dy));
    const centerDx = (minX + maxX) / 2, centerDy = (minY + maxY) / 2;
    const centerY = box.top + (box.height + labelHeight) / 2;
    // Fit the complete cluster, including marker radii and the title, before scaling it.
    const fit = Math.min(5, (box.width - 2 * pad) / Math.max(maxX - minX, 1),
      (box.height - labelHeight - 2 * pad) / Math.max(maxY - minY, 1));
    const zoom = Math.floor(fit * 10) / 10;
    const edgeX = centerX + Math.sign(origin.x - centerX) * box.width / 2;
    loupe.append(
      svg('line', { x1: origin.x, y1: origin.y, x2: edgeX, y2: centerY, class: 'loupe-anchor' }),
      svg('rect', { x: centerX - box.width / 2, y: box.top, width: box.width, height: box.height, class: 'loupe-frame' }),
      svg('text', { x: centerX, y: box.top + 15, 'text-anchor': 'middle', class: 'loupe-label' }, 'ZOOM ×' + zoom),
    );
    const stacked = [...neighbors].sort((a, b) => Number(a.i === index) - Number(b.i === index));
    for (const p of stacked) {
      const cx = centerX + (p.dx - centerDx) * zoom;
      const cy = centerY + (p.dy - centerDy) * zoom;
      const badge = svg('g', { class: 'tradeoff-dot loupe-dot', transform: 'translate(' + cx + ',' + cy + ')',
        'data-tone': visible[p.i].tone ?? 'v9' });
      if (p.i === index) badge.setAttribute('data-selected', '');
      badge.append(svg('circle', { r: 11, class: 'dot-ring' }), svg('circle', { r: 8.5 }),
        svg('text', { y: 3.6, 'text-anchor': 'middle' }, String(p.i + 1)));
      loupe.append(badge);
    }
  }

  function select(index: number) {
    for (const [i, { marker, button }] of entries.entries()) {
      marker.toggleAttribute('data-selected', i === index);
      button.setAttribute('aria-pressed', String(i === index));
    }
    plot.append(loupe);
    for (const { marker } of entries) plot.append(marker);
    plot.append(entries[index].marker);
    showLoupe(index);
    const point = visible[index];
    readout.textContent = point.label + ': ' + format(point.rtf, 4, ' RTF') + ' · ' + format(point.quality, 2, ' dB') + ' SI-SDR';
  }
  for (const [i, p] of visible.entries()) {
    const number = String(i + 1);
    const at = svg('g', { class: 'tradeoff-dot', transform: `translate(${x(p.rtf)},${y(p.quality)})`, 'data-tone': p.tone ?? 'v9' });
    at.append(svg('circle', { r: 13, class: 'dot-ring' }), svg('circle', { r: 8.5 }),
      svg('text', { y: 3.6, 'text-anchor': 'middle' }, number));
    at.addEventListener('click', () => select(i));
    plot.append(at);
    const row = element('li');
    const swatch = element('span', number, 'plot-index');
    swatch.dataset.tone = p.tone ?? 'v9';
    swatch.setAttribute('aria-hidden', 'true');
    const button = element('button', undefined, 'plot-option');
    button.type = 'button';
    button.setAttribute('aria-pressed', 'false');
    button.append(swatch, element('strong', p.label), element('span', format(p.rtf, 3, ' RTF') + ' · ' + format(p.quality, 2, ' dB'), 'plot-value'));
    button.addEventListener('click', () => select(i));
    entries.push({ marker: at, button });
    row.append(button);
    legend.append(row);
  }
  const panel = element('div');
  panel.append(legend, readout);
  frame.append(plot, panel);
  return frame;
}
