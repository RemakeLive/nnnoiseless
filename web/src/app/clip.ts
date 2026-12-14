import { denoiseBuffer, denoiseHushBuffer } from '../pkg/nnnoiseless.js';
import { resetTimeline, stopPlayback } from './playback';
import { errorMessage } from './errors';
import { enhance, modelBytes } from './models';
import { settings } from './settings';
import { state } from './state';
import kokoro from './voices.json';
import phonon from './phonon.json';
import { mixScene, scenes, type Scene } from './scenes';
import { ui } from './ui';
import { drawWave } from './waveform';

const catalog = [...kokoro, ...phonon.map(v => ({ ...v, model: 'Gradium Phonon 40M' }))];
const samples = new Map<string, Promise<Float32Array>>();
let loadId = 0;
let processing: AbortController | undefined;
let scene: Scene = 'fan';
let currentVoice = '';

function preferredVoice() {
  const requested = new URLSearchParams(location.search).get('voice');
  const explicit = catalog.find(v => v.id === requested);
  if (explicit) return explicit;
  for (const lang of navigator.languages) {
    const locale = lang.toLowerCase();
    const match = catalog.find(v => v.id === locale) ??
      catalog.find(v => v.id.split('-')[0] === locale.split('-')[0]);
    if (match) return match;
  }
  return catalog[0];
}

export function initLibrary() {
  for (const item of catalog) {
    ui.voice.add(new Option(item.language + ' · ' + item.voice, item.id));
  }
  ui.voice.value = preferredVoice().id;
  ui.voice.disabled = false;
  ui.voice.onchange = () => void loadClip();
  ui.level.onchange = () => void loadClip();
  for (const [key, title] of Object.entries(scenes)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = title;
    button.dataset.scene = key;
    button.onclick = () => {
      if (key === scene) return;
      scene = key as Scene;
      void loadClip();
    };
    ui.scenes.append(button);
  }
  ui.demo.onclick = () => {
    if (!ui.library.hidden) ui.voice.selectedIndex = (ui.voice.selectedIndex + 1) % catalog.length;
    void loadClip();
  };
  void loadClip();
}

async function decode(bytes: ArrayBuffer) {
  const decoded = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(bytes);
  const mono = new Float32Array(decoded.length);
  for (let c = 0; c < decoded.numberOfChannels; c++) {
    const data = decoded.getChannelData(c);
    for (let i = 0; i < data.length; i++) mono[i] += data[i] / decoded.numberOfChannels;
  }
  return mono;
}

function speech(id: string) {
  const cached = samples.get(id);
  if (cached) return cached;
  const pending = fetch(new URL('audio/' + id + '.wav', document.baseURI))
    .then(async response => {
      if (!response.ok) throw new Error('Sample unavailable');
      return decode(await response.arrayBuffer());
    })
    .catch(error => {
      samples.delete(id);
      throw error;
    });
  samples.set(id, pending);
  return pending;
}

export async function loadClip(file?: File) {
  processing?.abort();
  const id = ++loadId;
  ui.processTime.textContent = '';
  const voice = catalog[ui.voice.selectedIndex];
  const position = !file && currentVoice === voice.id ? Number(ui.seek.value) : 0;
  stopPlayback(position);
  ui.playBefore.disabled = ui.playAfter.disabled = ui.download.disabled = ui.seek.disabled = true;
  ui.clipInfo.textContent = 'Decoding audio…';
  ui.transcript.hidden = true;
  ui.library.hidden = ui.credits.hidden = !!file;
  ui.nextLabel.textContent = file ? 'Use samples' : 'Next voice';
  ui.level.disabled = scene === 'clean';
  for (const button of ui.scenes.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button.dataset.scene === scene));
  }
  state.clip = state.denoised = null;
  try {
    const clean = file ? await decode(await file.arrayBuffer()) : await speech(voice.id);
    if (id !== loadId) return;
    const mixed = file ? clean : mixScene(clean, scene, Number(ui.level.value));
    const name = file?.name ?? voice.language + ' · ' + scenes[scene];
    state.clip = { samples: mixed, sampleRate: 48000, name };
    currentVoice = file ? '' : voice.id;
    ui.clipInfo.textContent = name;
    ui.format.textContent = 'MONO · 48 kHz';
    if (!file) {
      ui.transcript.textContent = voice.text;
      ui.transcript.lang = voice.id === 'demo' ? 'en' : voice.id;
      ui.transcript.hidden = false;
      ui.voiceModel.textContent = voice.model + ' ↗';
      ui.voiceModel.href = voice.model.includes('Phonon')
        ? 'https://huggingface.co/melser/phonon-40m-multilingual-onnx'
        : 'https://huggingface.co/hexgrad/Kokoro-82M';
    }
    ui.playBefore.disabled = false;
    resetTimeline(mixed.length / 48000, position);
    drawWave(ui.waveBefore, mixed, 'before');
    processClip();
  } catch (error) {
    if (id !== loadId) return;
    ui.clipInfo.textContent = 'No audio';
    ui.processTime.textContent = file ? 'Could not decode audio. Try a WAV file.' : 'Sample unavailable. Try another voice.';
    for (const canvas of [ui.waveBefore, ui.waveAfter]) canvas.width = canvas.width;
    console.warn(errorMessage(error));
  }
}

export async function processClip() {
  processing?.abort();
  processing = new AbortController();
  const { signal } = processing;
  if (!state.clip) return;
  stopPlayback(Number(ui.seek.value));
  const { samples, sampleRate } = state.clip;
  const current = settings();
  state.denoised = null;
  ui.download.disabled = ui.playAfter.disabled = true;
  ui.waveAfter.getContext('2d')?.clearRect(0, 0, ui.waveAfter.width, ui.waveAfter.height);
  const engine = current.backend;
  try {
    let elapsed: number;
    if (engine === 'rnnoise' || engine === 'hush') {
      if (engine === 'hush') ui.processTime.textContent = 'Loading Hush…';
      const bytes = engine === 'hush' ? await modelBytes(engine) : null;
      if (signal.aborted) return;
      const started = performance.now();
      state.denoised = bytes
        ? denoiseHushBuffer(samples, sampleRate, current.attenuationDb, bytes)
        : denoiseBuffer(samples, sampleRate, current.attenuationDb, current.vadThreshold, current.lookahead);
      elapsed = performance.now() - started;
    } else {
      ui.processTime.textContent = 'Loading ' + engine + ' and ONNX Runtime…';
      const result = await enhance(engine, samples, signal, percent => {
        if (!signal.aborted) ui.processTime.textContent = 'Processing · ' + percent + '%';
      });
      if (signal.aborted) return;
      state.denoised = result.output;
      elapsed = result.elapsed;
    }
    const speed = samples.length / sampleRate * 1000 / Math.max(0.1, elapsed);
    ui.processTime.textContent = 'Processed in ' + elapsed.toFixed(0) + ' ms · ' + speed.toFixed(1) + '× real time';
    drawWave(ui.waveAfter, state.denoised, 'after');
    ui.download.disabled = ui.playAfter.disabled = false;
  } catch (error) {
    if (!signal.aborted) ui.processTime.textContent = 'Processing failed. ' + errorMessage(error);
  }
}
