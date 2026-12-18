// Keep all language catalogs complete, including messages behind error paths.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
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

const languages = JSON.parse(await readFile(new URL('../src/locales/languages.json', import.meta.url)));
const voices = JSON.parse(await readFile(new URL('../src/app/voices.json', import.meta.url)));
const extra = JSON.parse(await readFile(new URL('../src/app/phonon.json', import.meta.url)));
const base = code => code.split('-')[0];
assert.deepEqual(new Set(Object.keys(languages).map(base)),
  new Set([...voices, ...extra].map(v => v.id === 'demo' ? 'en' : base(v.id))));
const messages = {};
for (const [locale, { language, name }] of Object.entries(languages)) {
  assert.ok(name && language);
  messages[locale] = { language, ...await load(locale) };
}
const { global: composer } = createI18n({ legacy: false, locale: 'en', fallbackLocale: false, messages });
const english = new Map(entries(messages.en));
const placeholders = text => [...new Set([...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]))].sort();
for (const [locale, catalog] of Object.entries(messages)) {
  const localized = new Map(entries(catalog));
  assert.deepEqual([...localized.keys()].sort(), [...english.keys()].sort(), locale);
  for (const id of ['fan', 'typing', 'rain', 'traffic']) {
    assert.ok(catalog.studio.library.scenes[id].trim(), locale + ' ' + id);
  }
  composer.locale.value = locale;
  for (const [key, text] of localized) {
    const names = placeholders(text);
    assert.deepEqual(names, placeholders(english.get(key)), locale + ' ' + key);
    const args = Object.fromEntries(names.map(name => [name, 2]));
    const result = composer.t(key, args);
    assert.ok(result.trim() && result !== key, locale + ' ' + key);
  }
}
console.log('Checked ' + english.size + ' Vue I18n messages in ' + Object.keys(messages).length + ' languages.');

// A caption locale does not require UI messages or a new voice.
const tour = new URL('../src/tour/', import.meta.url);
const script = JSON.parse(await readFile(new URL('script.json', tour)));
const captions = Object.fromEntries(script.map(({ id, en }) => [id, en]));
for (const { id, en, es } of script) {
  const english = en.split('|');
  const spanish = es.split('|');
  assert.equal(spanish.length, english.length, id);
  assert.ok([...english, ...spanish].every(part => part.trim()), id);
}
const flagship = script.find(cue => cue.id === 'flagship');
for (const text of [flagship.en, flagship.es]) assert.match(text, /large.*300/);
const examples = JSON.parse(await readFile(new URL('examples.json', tour)));
const [original, ...models] = JSON.parse(await readFile(new URL('tracks.json', tour)));
assert.equal(original, 'original');
assert.equal(new Set([original, ...models]).size, models.length + 1, 'Each track must be unique');
assert.deepEqual(Object.keys(examples), models);
for (const lang of ['en', 'es']) {
  const files = await readdir(new URL('../public/tour/' + lang + '/examples/', import.meta.url));
  assert.deepEqual(files.filter(name => name.endsWith('.flac')).sort(),
    ['before', ...models].map(name => name + '.flac').sort(), lang);
}
for (const name of models) {
  assert.ok(examples[name].length === 2 && examples[name].every(text => text.trim()));
  captions['hear-' + name] = examples[name][1];
}
const files = (await readdir(new URL('subtitles/', tour))).filter(name => name.endsWith('.json'));
for (const file of files) {
  const code = file.slice(0, -5);
  assert.equal(Intl.getCanonicalLocales(code)[0], code);
  assert.ok(!['en', 'es', 'off', 'all', 'voice'].includes(code));
  const lines = JSON.parse(await readFile(new URL('subtitles/' + file, tour)));
  assert.deepEqual(Object.keys(lines).sort(), Object.keys(captions).sort(), file);
  assert.match(lines.flagship, /large.*300/, file);
  // A translation can supply whole scenes or match the narration's cue breaks throughout.
  const segmented = Object.values(lines).some(line => line.includes('|'));
  for (const [id, source] of Object.entries(captions)) {
    const parts = lines[id].split('|');
    assert.ok(parts.every(part => part.trim()), file + ' ' + id);
    assert.equal(parts.length, segmented ? source.split('|').length : 1, file + ' ' + id);
  }
}
console.log('Checked subtitle coverage and cue breaks in ' + files.length + ' additional languages.');
