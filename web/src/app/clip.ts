import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { denoiseBuffer, denoiseHushBuffer } from '../pkg/nnnoiseless.js';
import { errorMessage } from './errors';
import { isolate } from './isolator';
import { enhance, modelBytes } from './models';
import { usePlayback } from './playback';
import { assets, defaultSeed, rate as sampleRate, renderScene, scenes, type Renderer, type Scene } from './scenes';
import type { Backend, Clip, Settings } from './types';
import kokoro from './voices.json';
import phonon from './phonon.json';

export const catalog = [...kokoro, ...phonon.map(voice => ({ ...voice, model: 'Gradium Phonon 40M' }))];

type ProcessStatus =
  | { type: 'starting' | 'idle' | 'decodeFailed' | 'sampleUnavailable' }
  | { type: 'loadingModel'; engine: Exclude<Backend, 'rnnoise'> }
  | { type: 'processing'; percent: number }
  | { type: 'processed'; elapsed: number; speed: number }
  | { type: 'processingFailed'; error: unknown };

function preferredVoice() {
  const requested = new URLSearchParams(location.search).get('voice');
  const explicit = catalog.find(voice => voice.id === requested);
  if (explicit) return explicit;
  for (const lang of navigator.languages) {
    const locale = lang.toLowerCase();
    const match = catalog.find(voice => voice.id === locale) ??
      catalog.find(voice => voice.id.split('-')[0] === locale.split('-')[0]);
    if (match) return match;
  }
  return catalog[0];
}

async function decode(bytes: ArrayBuffer) {
  const decoded = await new OfflineAudioContext(1, 1, sampleRate).decodeAudioData(bytes);
  const mono = new Float32Array(decoded.length);
  for (let c = 0; c < decoded.numberOfChannels; c++) {
    const data = decoded.getChannelData(c);
    for (let i = 0; i < data.length; i++) mono[i] += data[i] / decoded.numberOfChannels;
  }
  return mono;
}

export function useClip(settings: Settings) {
  const voiceId = ref(preferredVoice().id);
  const voice = computed(() => catalog.find(item => item.id === voiceId.value) ?? catalog[0]);
  const params = new URLSearchParams(location.search);
  const scene = ref<Scene>(scenes.find(id => id === params.get('scene')) ?? 'fan');
  const snr = Number(params.get('snr') || '6');
  const level = ref(snr >= -6 && snr <= 24 ? Math.round(snr * 2) / 2 : 6);
  const requestedSeed = Number(params.get('seed') || defaultSeed);
  const seed = ref(Number.isInteger(requestedSeed) && requestedSeed >= 1 && requestedSeed <= 999999 ? requestedSeed : defaultSeed);
  const mix = params.get('mix');
  const renderer = ref<Renderer>(mix === 'legacy' || mix === 'synthetic' ? mix : 'recorded');
  const fallback = ref(false);
  const noise = shallowRef<Float32Array | null>(null);
  const achieved = ref<number | null>(null);
  const localFile = shallowRef<File>();
  const clip = shallowRef<Clip | null>(null);
  const denoised = shallowRef<Float32Array | null>(null);
  const clipStatus = ref<'loading' | 'decoding' | 'ready' | 'unavailable'>('loading');
  const processStatus = shallowRef<ProcessStatus>({ type: 'starting' });
  const playback = usePlayback(clip, denoised, noise);
  const cache = new Map<string, Float32Array>();
  let loading: AbortController | undefined;
  let processing: AbortController | undefined;
  let currentVoice = '';

  function updateLink() {
    if (localFile.value) return;
    const url = new URL(location.href);
    url.searchParams.set('voice', voiceId.value);
    url.searchParams.set('scene', scene.value);
    url.searchParams.set('snr', String(level.value));
    url.searchParams.set('seed', String(seed.value));
    url.searchParams.set('mix', fallback.value ? 'synthetic' : renderer.value);
    history.replaceState(history.state, '', url);
  }

  async function fetchSamples(path: string, signal: AbortSignal) {
    const cached = cache.get(path);
    if (cached) return cached;
    const response = await fetch(new URL(path, document.baseURI), { signal });
    if (!response.ok) throw new Error('Sample unavailable');
    const samples = await decode(await response.arrayBuffer());
    signal.throwIfAborted();
    cache.set(path, samples);
    return samples;
  }

  async function loadClip() {
    loading?.abort();
    processing?.abort();
    const controller = loading = new AbortController();
    const { signal } = controller;
    const file = localFile.value;
    const selectedVoice = voice.value.id;
    const position = !file && currentVoice === selectedVoice ? playback.position.value : 0;
    playback.stopPlayback(position);
    clipStatus.value = 'decoding';
    processStatus.value = { type: 'idle' };
    clip.value = denoised.value = noise.value = null;
    achieved.value = null;
    fallback.value = false;
    const options = { scene: scene.value, snr: level.value, seed: seed.value, renderer: renderer.value };
    try {
      const clean = file ? await decode(await file.arrayBuffer()) : await fetchSamples(`audio/${selectedVoice}.wav`, signal);
      if (signal.aborted) return;
      let samples = clean;
      if (!file) {
        const bank: Record<string, Float32Array> = {};
        try {
          await Promise.all(assets(options).map(async name => {
            bank[name] = await fetchSamples(`noise/${name}.flac`, signal);
          }));
        } catch {
          if (signal.aborted) return;
          fallback.value = true;
          options.renderer = 'synthetic';
        }
        if (signal.aborted) return;
        const mix = renderScene(clean, options, bank);
        samples = mix.samples;
        noise.value = mix.noise;
        achieved.value = mix.achieved;
        updateLink();
      }
      clip.value = { samples, sampleRate };
      currentVoice = file ? '' : selectedVoice;
      clipStatus.value = 'ready';
      playback.resetTimeline(samples.length / sampleRate, position);
      void processClip();
    } catch (error) {
      if (signal.aborted) return;
      clipStatus.value = 'unavailable';
      processStatus.value = { type: file ? 'decodeFailed' : 'sampleUnavailable' };
      console.warn(errorMessage(error));
    }
  }

  async function processClip() {
    if (!clip.value) return;
    processing?.abort();
    processing = new AbortController();
    const { signal } = processing;
    playback.stopPlayback(playback.position.value);
    const { samples, sampleRate } = clip.value;
    const { backend, attenuationDb, vadThreshold, lookahead } = settings;
    denoised.value = null;
    if (backend !== 'rnnoise') processStatus.value = { type: 'loadingModel', engine: backend };

    try {
      let elapsed: number;
      if (backend === 'rnnoise' || backend === 'hush') {
        const bytes = backend === 'hush' ? await modelBytes(backend) : null;
        if (signal.aborted) return;
        const started = performance.now();
        denoised.value = bytes
          ? denoiseHushBuffer(samples, sampleRate, attenuationDb, bytes)
          : denoiseBuffer(samples, sampleRate, attenuationDb, vadThreshold, lookahead);
        elapsed = performance.now() - started;
      } else {
        const progress = (percent: number) => {
          if (!signal.aborted) processStatus.value = { type: 'processing', percent };
        };
        const result = backend === 'voice-isolator'
          ? await isolate(samples, signal, progress)
          : await enhance(backend, samples, signal, progress);
        if (signal.aborted) return;
        denoised.value = result.output;
        elapsed = result.elapsed;
      }
      const speed = samples.length / sampleRate * 1000 / Math.max(0.1, elapsed);
      processStatus.value = { type: 'processed', elapsed, speed };
    } catch (error) {
      if (!signal.aborted) processStatus.value = { type: 'processingFailed', error };
    }
  }

  function nextVoice() {
    if (localFile.value) localFile.value = undefined;
    else voiceId.value = catalog[(catalog.indexOf(voice.value) + 1) % catalog.length].id;
  }

  watch([voiceId, scene, level, seed, renderer, localFile], () => void loadClip());
  watch(settings, () => void processClip());
  onBeforeUnmount(() => {
    loading?.abort();
    processing?.abort();
  });

  return {
    voiceId, voice, scene, level, seed, renderer, noise, achieved, fallback, localFile, clip, denoised, clipStatus, processStatus,
    loadClip, nextVoice, ...playback,
  };
}
