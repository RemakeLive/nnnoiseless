import { element } from './ui';

export type ChartRow = {
  label: string;
  value: number | null;
  display: string;
  tone?: 'reference' | 'input' | 'dry' | 'rts' | 'v9';
};

const ratio = (n: number) => Math.round(n * 10000) / 100 + '%';
const axisNumber = new Intl.NumberFormat('en', { maximumFractionDigits: 4 });

export function chart(rows: ChartRow[], label: string, minimumScale: number, unit: string, showBudget = false): HTMLElement {
  const frame = element('div', undefined, 'chart-frame');
  const list = element('ul', undefined, 'chart');
  list.setAttribute('aria-label', label);
  const values = rows.flatMap(({ value }) => value == null ? [] : [value]);
  const max = Math.ceil(Math.max(minimumScale, ...values) / minimumScale) * minimumScale;
  const min = Math.floor(Math.min(0, ...values) / minimumScale) * minimumScale;
  const at = (value: number) => (value - min) / (max - min);
  const ticks = min < 0 ? [min, 0, max] : [0, max / 2, max];

  for (const row of rows) {
    const li = element('li', undefined, 'chart-row');
    const label = element('span', row.label, 'row-label');
    const track = element('span', undefined, 'track');
    track.setAttribute('aria-hidden', 'true');
    track.style.setProperty('--zero', ratio(at(0)));
    track.style.setProperty('--mid', ratio(at(ticks[1])));
    if (showBudget && max > 1) {
      const line = element('span', undefined, 'budget-line');
      line.style.left = ratio(at(1));
      track.append(line);
    }
    if (row.value !== null) {
      const bar = element('span', undefined, 'bar');
      bar.dataset.tone = row.tone ?? 'v9';
      bar.dataset.sign = row.value < 0 ? 'negative' : 'positive';
      bar.style.setProperty('--start', ratio(at(Math.min(0, row.value))));
      bar.style.setProperty('--distance', ratio(Math.abs(row.value) / (max - min)));
      track.append(bar);
    }
    li.append(label, track, element('span', row.display, 'row-value'));
    list.append(li);
  }

  const axis = element('div', undefined, 'chart-axis');
  axis.setAttribute('aria-hidden', 'true');
  const labels = element('div', undefined, 'axis-labels');
  for (const [index, tick] of ticks.entries()) {
    const l = element('span', axisNumber.format(tick));
    l.dataset.at = String(index);
    l.style.left = ratio(at(tick));
    labels.append(l);
  }
  axis.append(element('span'), labels, element('span', unit, 'axis-unit'));
  frame.append(list, axis);
  return frame;
}
