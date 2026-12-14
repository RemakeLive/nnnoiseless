export type Point = { label: string; rtf: number; quality: number | null; tone?: string };
export type Coordinate = { x: number; y: number };

export const plotBounds = { width: 500, height: 222, left: 52, right: 482, top: 15, bottom: 182 };
const { left, right, top, bottom } = plotBounds;

export function tradeoffScale(visible: readonly (Point & { quality: number })[]) {
  const minLog = Math.min(-2, Math.floor(Math.log10(Math.min(...visible.map(p => p.rtf)))));
  const maxLog = Math.max(0, Math.ceil(Math.log10(Math.max(...visible.map(p => p.rtf)))));
  const minY = Math.floor(Math.min(0, ...visible.map(p => p.quality)) / 10) * 10;
  const maxY = Math.ceil(Math.max(10, ...visible.map(p => p.quality)) / 10) * 10;
  const x = (value: number) => left + (Math.log10(value) - minLog) / (maxLog - minLog) * (right - left);
  const y = (value: number) => bottom - (value - minY) / (maxY - minY) * (bottom - top);
  const xTicks = Array.from({ length: maxLog - minLog + 1 }, (_, index) => {
    const value = 10 ** (minLog + index);
    return { value, x: x(value) };
  });
  const yTicks = Array.from({ length: (maxY - minY) / 10 + 1 }, (_, index) => {
    const value = minY + index * 10;
    return { value, y: y(value) };
  });
  const points = visible.map((point, index) => ({ ...point, index, x: x(point.rtf), y: y(point.quality) }));
  return { xTicks, yTicks, points };
}

export function tradeoffLoupe(coordinates: readonly Coordinate[], index: number) {
  const origin = coordinates[index];
  if (!origin) return;
  const neighbors = coordinates.flatMap((point, i) => {
    const dx = point.x - origin.x;
    const dy = point.y - origin.y;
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
  const minX = Math.min(...neighbors.map(n => n.dx));
  const maxX = Math.max(...neighbors.map(n => n.dx));
  const minY = Math.min(...neighbors.map(n => n.dy));
  const maxY = Math.max(...neighbors.map(n => n.dy));
  const centerDx = (minX + maxX) / 2;
  const centerDy = (minY + maxY) / 2;
  const centerY = box.top + (box.height + labelHeight) / 2;
  // Fit the complete cluster, including marker radii and the title, before scaling it.
  const fit = Math.min(5, (box.width - 2 * pad) / Math.max(maxX - minX, 1),
    (box.height - labelHeight - 2 * pad) / Math.max(maxY - minY, 1));
  const zoom = Math.floor(fit * 10) / 10;
  const edgeX = centerX + Math.sign(origin.x - centerX) * box.width / 2;
  const badges = neighbors.sort((a, b) => Number(a.i === index) - Number(b.i === index))
    .map(({ i, dx, dy }) => ({ i, x: centerX + (dx - centerDx) * zoom, y: centerY + (dy - centerDy) * zoom }));
  return { box, centerX, centerY, origin, edgeX, zoom, badges };
}
