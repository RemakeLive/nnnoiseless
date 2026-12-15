import type { Caption } from '../presentation/Timeline';
import languages from '../locales/languages.json';
import en from '../locales/en/studio.json';
import es from '../locales/es/studio.json';
import script from './script.json';
import examples from './examples.json';

const phrases = (index: number) => Object.fromEntries(
  Object.entries(examples).map(([name, pair]) => ['hear-' + name, pair[index]]),
);

export type CaptionSlot = { start: number; id: string; part: 0 | 1 };
export type CaptionTracks = Record<string, Caption[]>;

const sources = import.meta.glob<Record<string, string>>('./subtitles/*.json', { import: 'default', eager: true });
const catalog: Record<string, Record<string, string>> = {
  en: { ...phrases(1), ...en.library.scenes, ...Object.fromEntries(script.map(c => [c.id, c.en])) },
  es: { ...phrases(0), ...es.library.scenes, ...Object.fromEntries(script.map(c => [c.id, c.es])) },
};
for (const [path, lines] of Object.entries(sources)) {
  const code = path.slice('./subtitles/'.length, -'.json'.length);
  catalog[code] = lines;
}

// Keep the platform order, then offer subtitle-only locales without requiring
// additional interface catalogs or generated speech.
export const subtitleCodes = [...new Set([...Object.keys(languages), ...Object.keys(catalog)])]
  .filter(code => Object.hasOwn(catalog, code));
export const subtitleNames = Object.fromEntries(subtitleCodes.map(code => {
  const name = languages[code as keyof typeof languages]?.name ?? new Intl.DisplayNames([code], { type: 'language' }).of(code);
  return [code, code === 'pt-BR' ? 'Português BR' : name ?? code];
}));

export function subtitleFromQuery(value: string | null, fallback: string): string {
  if (value === 'off') return 'off';
  const match = (language: string) => subtitleCodes.find(code => code.toLowerCase() === language.toLowerCase())
    ?? subtitleCodes.find(code => code.split('-')[0] === language.toLowerCase().split('-')[0]);
  return (value && match(value)) || match(fallback) || 'en';
}

// Timing belongs to the spoken take. Every translation uses its same cue
// boundaries, including the opening and listening examples.
export function captionTracks(slots: CaptionSlot[]): CaptionTracks {
  return Object.fromEntries(subtitleCodes.map(code => [code, slots.map(({ start, id, part }) => {
    const text = catalog[code][id]?.split('|')[part] || catalog.en[id].split('|')[part];
    return { start, text };
  })]));
}
