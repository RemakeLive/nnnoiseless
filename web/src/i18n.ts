import { watch } from 'vue';
import { createI18n } from 'vue-i18n';
import studioEn from './locales/en/studio.json';
import studioEs from './locales/es/studio.json';
import researchEn from './locales/en/research.json';
import researchEs from './locales/es/research.json';
import frontierEn from './locales/en/frontier.json';
import frontierEs from './locales/es/frontier.json';

const preferenceKey = 'nnnoiseless.ui-language';
const messages = {
  en: { language: 'Interface language', studio: studioEn, research: researchEn, frontier: frontierEn },
  es: { language: 'Idioma de la interfaz', studio: studioEs, research: researchEs, frontier: frontierEs },
};
type Locale = keyof typeof messages;

function supported(value: string | null): value is Locale {
  return value !== null && Object.hasOwn(messages, value);
}

function resolveLocale(): Locale {
  const requested = new URLSearchParams(location.search).get('lang');
  if (supported(requested)) return requested;
  try {
    const stored = localStorage.getItem(preferenceKey);
    if (supported(stored)) return stored;
  } catch {
    // Storage can be disabled in embedded or private contexts.
  }
  return navigator.languages.map(lang => lang.toLowerCase().split('-')[0]).find(supported) ?? 'en';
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
  if (!supported(value)) return;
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
