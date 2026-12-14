export type ChartRow = {
  label: string;
  value: number | null;
  display: string;
  tone?: 'reference' | 'input' | 'dry' | 'rts' | 'v9';
};

export const tones: Partial<Record<string, ChartRow['tone']>> = {
  rnnoise: 'reference', vi: 'reference', input: 'input', rts: 'rts', dry: 'dry',
};

export const percent = (value: number) => Math.round(value * 10000) / 100 + '%';

export function barScale(rows: readonly ChartRow[], minimumScale: number) {
  const values = rows.flatMap(({ value }) => value == null ? [] : [value]);
  const max = Math.ceil(Math.max(minimumScale, ...values) / minimumScale) * minimumScale;
  const min = Math.floor(Math.min(0, ...values) / minimumScale) * minimumScale;
  const span = max - min;
  const at = (value: number) => percent((value - min) / span);
  const ticks = min < 0 ? [min, 0, max] : [0, max / 2, max];
  return { max, span, at, ticks };
}
