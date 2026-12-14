import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { denoiseBuffer, denoiseHushBuffer } from '../pkg/nnnoiseless.js';
import { errorMessage } from './errors';
import { isolate } from './isolator';
import { enhance, modelBytes } from './models';
import { usePlayback } from './playback';
import { mixScene, type Scene } from './scenes';
import type { Backend, Clip, Settings } from './types';
import kokoro from './voices.json';
import phonon from './phonon.json';

export const catalog = [...kokoro, ...phonon.map(voice => ({ ...voice, model: 'Gradium Phonon 40M' }))];

const sampleRate = 48_000;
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
  const scene = ref<Scene>('fan');
  const level = ref(6);
  const localFile = shallowRef<File>();
  const clip = shallowRef<Clip | null>(null);
  const denoised = shallowRef<Float32Array | null>(null);
  const clipStatus = ref<'loading' | 'decoding' | 'ready' | 'unavailable'>('loading');
  const processStatus = shallowRef<ProcessStatus>({ type: 'starting' });
  const playback = usePlayback(clip, denoised);
  const samples = new Map<string, Promise<Float32Array>>();
  let loadId = 0;
  let processing: AbortController | undefined;
  let currentVoice = '';

  function speech(id: string) {
    const cached = samples.get(id);
    if (cached) return cached;
    const pending = fetch(new URL(`audio/${id}.wav`, document.baseURI))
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

  async function loadClip() {
    processing?.abort();
    const id = ++loadId;
    const file = localFile.value;
    const selectedVoice = voice.value.id;
    const position = !file && currentVoice === selectedVoice ? playback.position.value : 0;
    playback.stopPlayback(position);
    clipStatus.value = 'decoding';
    processStatus.value = { type: 'idle' };
    clip.value = denoised.value = null;
    try {
      const clean = file ? await decode(await file.arrayBuffer()) : await speech(selectedVoice);
      if (id !== loadId) return;
      const mixed = file ? clean : mixScene(clean, scene.value, level.value);
      clip.value = { samples: mixed, sampleRate };
      currentVoice = file ? '' : selectedVoice;
      clipStatus.value = 'ready';
      playback.resetTimeline(mixed.length / sampleRate, position);
      void processClip();
    } catch (error) {
      if (id !== loadId) return;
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

  watch([voiceId, scene, level, localFile], () => void loadClip());
  watch(settings, () => void processClip());
  onBeforeUnmount(() => {
    loadId++;
    processing?.abort();
  });

  return {
    voiceId, voice, scene, level, localFile, clip, denoised, clipStatus, processStatus,
    loadClip, nextVoice, ...playback,
  };
}
