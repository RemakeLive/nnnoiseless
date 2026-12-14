import { type Model } from './platforms';

export const axes = {
  quality: { label: 'SI-SDR · 48 kHz', unit: 'SI-SDR (dB)' },
  narrow: { label: 'SI-SDR · 16 kHz', unit: 'SI-SDR (dB)' },
  sig: { label: 'DNSMOS SIG', unit: 'DNSMOS SIG' },
  ovrl: { label: 'DNSMOS OVRL', unit: 'DNSMOS OVRL' },
};
export type Metric = keyof typeof axes;
export type Point = { model: Model; score: number; cost: number; efficient: boolean };

export function scoreModels(rows: Model[], metric: Metric): Point[] {
  const points = rows.flatMap(model => {
    const score = model[metric];
    return score == null ? [] : [{ model, score, cost: 1 / model.speed }];
  });
  return points.map(point => ({
    ...point,
    efficient: !point.model.comparisonOnly && !points.some(other =>
      !other.model.comparisonOnly && other.cost <= point.cost && other.score >= point.score &&
      (other.cost < point.cost || other.score > point.score)),
  }));
}

// Keep rounded ties at one coordinate and reserve a margin for the real-time boundary.
export function layout(points: Point[], width: number, speech: boolean) {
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
  const scores = Array.from({ length: 1 + Math.round((high - low) / step) }, (_, i) => low + i * step);
  const ticks: number[] = [];
  for (const value of [.001, .002, .003, .005, .01, .02, .03, .05, .1, .2, .3, .5, 1, 1.5, 2, 3, 5, 10, 20, 30, 50, 100]) {
    if (value < minCost || value > maxCost) continue;
    const last = ticks.at(-1);
    if (value !== 1 && ((last && x(value) - x(last) < 44) || Math.abs(x(value) - x(1)) < 38)) continue;
    ticks.push(value);
  }
  const dots = points.flatMap(point => {
    const { model, score, cost } = point;
    const group = points.filter(p => p.score === score && p.cost === cost);
    if (group[0] !== point) return [];
    const names = group.map(p => p.model.name);
    const radius = (small ? 3 : 4.5) + Math.sqrt(model.mb) * .48;
    const overlaps = points.some(p => p.cost === cost && p.score > score && y(score) - y(p.score) < radius);
    return [{ ...point, names, second: group[1]?.model, x: x(cost), y: y(score), radius, overlaps }];
  });
  const line = dots.filter(d => d.efficient).sort((a, b) => a.cost - b.cost).map(d => [d.x, d.y].join(',')).join(' ');
  return { width, small, left, right, top, bottom, mid: (top + bottom) / 2, x, y, ticks, scores, dots, line };
}

// Read all text sizes together, then place labels without triggering per-candidate reflows.
export function positionLabels(plot: ReturnType<typeof layout>, widths: number[]) {
  const { left, right, top, bottom, dots } = plot;
  const occupied = dots.map(d => {
    const r = Math.max(8, d.radius + 2);
    return { x: d.x - r, y: d.y - r, width: 2 * r, height: 2 * r };
  });
  return dots.map(({ x, y, radius }, i) => {
    const width = widths[i];
    const gap = radius + 7;
    const center = Math.min(right - width, Math.max(left, x - width / 2));
    const candidates = [x + gap, x - gap - width, center];
    for (let step = 0; step < 44; step++) {
      const ty = y + 4 + Math.ceil(step / 2) * (step % 2 ? -19 : 19);
      if (ty < top + 12 || ty > bottom - 4) continue;
      for (const tx of candidates) {
        if (tx < left || tx + width > right) continue;
        if (occupied.some(b => b.x < tx + width + 3 && b.x + b.width + 3 > tx &&
            b.y < ty + 5 && b.y + b.height > ty - 13)) continue;
        occupied.push({ x: tx, y: ty - 13, width, height: 18 });
        return { tx, ty, connector: step > 0, end: Math.max(tx, Math.min(tx + width, x)) };
      }
    }
    return { tx: center, ty: y, connector: false, end: x };
  });
}
