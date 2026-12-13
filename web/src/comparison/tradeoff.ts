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

    const centerX = origin.x > (left + right) / 2 ? 123 : 408;
    const centerY = 60;
    const nearest = Math.min(...neighbors.filter(p => p.i !== index).map(p => Math.hypot(p.dx, p.dy)));
    const zoom = Math.min(5, Math.max(2, Math.ceil(19 / Math.max(nearest, 1))));
    const padding = 58;
    const edgeX = centerX < origin.x ? centerX + padding : centerX - padding;
    loupe.append(
      svg('line', { x1: origin.x, y1: origin.y, x2: edgeX, y2: centerY, class: 'loupe-anchor' }),
      svg('rect', { x: centerX - padding, y: 20, width: padding * 2, height: 91, class: 'loupe-frame' }),
      svg('text', { x: centerX, y: 34, 'text-anchor': 'middle', class: 'loupe-label' }, 'ZOOM ×' + zoom),
    );
    for (const p of [...neighbors.filter(p => p.i !== index), neighbors.find(p => p.i === index)!]) {
      const cx = centerX + p.dx * zoom, cy = centerY + 8 + p.dy * zoom;
      if (Math.abs(cx - centerX) > 47 || cy < 45 || cy > 101) continue;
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
    plot.append(entries[index].marker, loupe);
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
