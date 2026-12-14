import { watch } from 'vue';
import { createI18n, type LocaleMessages } from 'vue-i18n';
import languages from './locales/languages.json';

export { languages };
const preferenceKey = 'nnnoiseless.ui-language';
type Locale = keyof typeof languages;
const locales = Object.keys(languages) as Locale[];
const catalogs = import.meta.glob<LocaleMessages<string>[string]>('./locales/*/*.json', { eager: true, import: 'default' });
const messages = Object.fromEntries(locales.map(code => [code, {
  language: languages[code].language,
  studio: catalogs[`./locales/${code}/studio.json`],
  frontier: catalogs[`./locales/${code}/frontier.json`],
  research: catalogs[`./locales/${code}/research.json`],
}]));

function matchLocale(value: string | null) {
  const base = value?.toLowerCase().split('-')[0];
  return locales.find(code => code.toLowerCase() === value?.toLowerCase()) ??
    locales.find(code => code.split('-')[0] === base);
}

function resolveLocale(): Locale {
  const requested = matchLocale(new URLSearchParams(location.search).get('lang'));
  if (requested) return requested;
  try {
    const stored = matchLocale(localStorage.getItem(preferenceKey));
    if (stored) return stored;
  } catch {
    // Storage can be disabled in embedded or private contexts.
  }
  return navigator.languages.map(matchLocale).find(code => code !== undefined) ?? 'en';
}

export const i18n = createI18n({
  legacy: false,
  locale: resolveLocale(),
  fallbackLocale: 'en',
  messages,
});
export const { locale, t } = i18n.global;

watch(locale, value => { document.documentElement.lang = value; }, { immediate: true });

export function setLanguage(value: string) {
  if (!Object.hasOwn(languages, value)) return;
  locale.value = value;
  try {
    localStorage.setItem(preferenceKey, value);
  } catch {
    // The URL carries the preference even when storage is unavailable.
  }
  const url = new URL(location.href);
  url.searchParams.set('lang', value);
  history.replaceState(history.state, '', url);
}

export function localizedHref(path: string) {
  const url = new URL(path, location.href);
  url.searchParams.set('lang', locale.value);
  return url.href;
}

// Hundreds of labels share a handful of formatter configurations on the dashboard.
const formatters = new Map<string, Intl.NumberFormat>();
export function formatNumber(value: number, options?: Intl.NumberFormatOptions) {
  const key = locale.value + JSON.stringify(options);
  let formatter = formatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale.value, options);
    formatters.set(key, formatter);
  }
  return formatter.format(value);
}
