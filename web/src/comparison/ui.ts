import { formatNumber, t } from '../i18n';

const localModelNames: Readonly<Partial<Record<string, string>>> = {
  'medium-speech-v9': 'Medium Speech v9',
  rts: 'RTS',
  dry: 'Dry',
};

export function localModelName(model: { id: string; label: string }): string {
  return model.id === 'rnnoise' ? t('research.bench.rnnoise') : localModelNames[model.id] ?? model.label;
}

export const count = (value: number) => formatNumber(value, { useGrouping: false });

export function format(value: number | null, digits: number, suffix = ''): string {
  return value == null || !Number.isFinite(value) ? '—' : formatNumber(value, {
    minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: false,
  }) + suffix;
}

export function signed(value: number | null, digits = 2): string {
  return value == null ? '—' : (value > 0 ? '+' : '') + format(value, digits, ' dB');
}

export function httpsSource(href: string): string {
  const url = new URL(href);
  if (url.protocol !== 'https:') throw new Error('Expected an HTTPS source URL');
  return url.href;
}
