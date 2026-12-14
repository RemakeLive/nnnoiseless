// Keep both language catalogs complete, including messages behind error paths.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createI18n } from 'vue-i18n';

async function load(locale) {
  const catalog = {};
  for (const section of ['studio', 'research', 'frontier']) {
    const file = new URL('../src/locales/' + locale + '/' + section + '.json', import.meta.url);
    catalog[section] = JSON.parse(await readFile(file, 'utf8'));
  }
  return catalog;
}

function entries(messages, prefix = '') {
  return Object.entries(messages).flatMap(([name, value]) => {
    const key = prefix + name;
    if (typeof value === 'string') return [[key, value]];
    return entries(value, key + '.');
  });
}

const messages = { en: await load('en'), es: await load('es') };
const { global: composer } = createI18n({ legacy: false, locale: 'en', fallbackLocale: false, messages });
const english = new Map(entries(messages.en));
const placeholders = text => [...new Set([...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]))].sort();
for (const [locale, catalog] of Object.entries(messages)) {
  const localized = new Map(entries(catalog));
  assert.deepEqual([...localized.keys()].sort(), [...english.keys()].sort(), locale);
  composer.locale.value = locale;
  for (const [key, text] of localized) {
    const names = placeholders(text);
    assert.deepEqual(names, placeholders(english.get(key)), locale + ' ' + key);
    const args = Object.fromEntries(names.map(name => [name, 2]));
    const result = composer.t(key, args);
    assert.ok(result.trim() && result !== key, locale + ' ' + key);
  }
}
console.log('Checked ' + english.size + ' Vue I18n messages in English and Spanish.');
