import kokoro from './voices.json';
import phonon from './phonon.json';
import takes from './takes.json';

const engines: Record<string, {model: string; repo: string}> = {
  kokoro: {model: 'Kokoro 82M', repo: 'hexgrad/Kokoro-82M'},
  phonon: {model: 'Gradium Phonon 40M', repo: 'melser/phonon-40m-multilingual-onnx'},
  zonos: {model: 'ZONOS3-Mini', repo: 'melser/ZONOS3-Mini-onnx'},
  reverb: {model: 'Reverb TTS', repo: 'melser/Reverb-TTS-onnx'},
  supertonic: {model: 'Supertonic 3', repo: 'Supertone/supertonic-3'},
};

// A sentence owns the locale and transcript. Stable recording IDs keep existing mix links playable.
const scripts = [...kokoro.map(row => ({...row, engine: 'kokoro'})), ...phonon.map(row => ({...row, engine: 'phonon'}))];
export const catalog = scripts.flatMap(({id: script, language, text, voice, engine}) => {
  const variants = takes.filter(take => take.script === script);
  const original = {id: script, voice, engine, primary: !variants.some(take => take.primary)};
  return [original, ...variants].sort((a, b) => Number(b.primary) - Number(a.primary)).map(take => ({
    ...take, ...engines[take.engine], script, language, text, lang: script === 'demo' ? 'en' : script,
  }));
});

export function preferredVoice(requested: string | null, languages: readonly string[]) {
  const explicit = catalog.find(voice => voice.id === requested);
  if (explicit) return explicit;
  for (const lang of languages) {
    const locale = lang.toLowerCase();
    const match = catalog.find(voice => voice.script === locale) ??
      catalog.find(voice => voice.lang.split('-')[0] === locale.split('-')[0]);
    if (match) return match;
  }
  return catalog[0];
}
