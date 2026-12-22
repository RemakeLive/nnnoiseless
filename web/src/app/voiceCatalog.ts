import { huggingFaceOwner } from '../projectLinks';
import kokoro from './voices.json';
import phonon from './phonon.json';
import levels from './voiceLevels.json';
import scenarios from './scenarios.json';
import takes from './takes.json';

const engines: Record<string, {model: string; repo: string}> = {
  kokoro: {model: 'Kokoro 82M', repo: 'hexgrad/Kokoro-82M'},
  phonon: {model: 'Gradium Phonon 40M', repo: `${huggingFaceOwner}/phonon-40m-multilingual-onnx`},
  zonos: {model: 'ZONOS3-Mini', repo: `${huggingFaceOwner}/ZONOS3-Mini-onnx`},
  reverb: {model: 'Reverb TTS', repo: `${huggingFaceOwner}/Reverb-TTS-onnx`},
  supertonic: {model: 'Supertonic 3', repo: 'Supertone/supertonic-3'},
};

// A sentence owns the locale and transcript. Stable recording IDs keep existing mix links playable.
const scripts = [...kokoro.map(row => ({...row, engine: 'kokoro'})), ...phonon.map(row => ({...row, engine: 'phonon'}))];
const recordings = scripts.flatMap(({id: script, language, text, voice, engine}) => {
  const variants = takes.filter(take => take.script === script);
  const original = {id: script, voice, engine, primary: !variants.some(take => take.primary)};
  return [original, ...variants].sort((a, b) => Number(b.primary) - Number(a.primary)).map(take => ({
    ...take, ...engines[take.engine], script, language, text, lang: script === 'demo' ? 'en' : script,
  }));
});

export const catalog = [
  ...recordings.map(row => ({ ...row, title: '' })),
  ...scenarios.map(row => ({ ...row, ...engines[row.engine], primary: true, script: row.id })),
];

// Attenuate to the quietest reading of each sentence. Preserve the original
// samples and use the same monitor gain for both sides of the denoising test.
const lufs: Record<string, number> = levels;
export function monitorGain(id: string) {
  if (!Object.hasOwn(lufs, id)) return 1;
  const script = catalog.find(v => v.id === id)?.script;
  const readings = catalog.filter(v => v.script === script).map(v => lufs[v.id]).filter(Number.isFinite);
  return 10 ** ((Math.min(...readings) - lufs[id]) / 20);
}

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
