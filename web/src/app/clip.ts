import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { errorMessage } from './errors';
import { isolate } from './isolator';
import { enhance, runWorker, type RenderResult } from './models';
import { usePlayback } from './playback';
import { assets, defaultSeed, rate as sampleRate, type renderScene, scenes, type Renderer, type Scene } from './scenes';
import type { Backend, Clip, Settings } from './types';
import { catalog, monitorGain, preferredVoice } from './voiceCatalog';

type ProcessStatus =
  | { type: 'starting' | 'idle' | 'decodeFailed' | 'sampleUnavailable' }
  | { type: 'loadingModel'; engine: Exclude<Backend, 'rnnoise'> }
  | { type: 'processing'; percent: number }
  | { type: 'processed'; elapsed: number; speed: number }
  | { type: 'processingFailed'; error: unknown };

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
  const params = new URLSearchParams(location.search);
  const voiceId = ref(preferredVoice(params.get('voice'), navigator.languages).id);
  const voice = computed(() => catalog.find(item => item.id === voiceId.value) ?? catalog[0]);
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
  const engineChosen = ref(params.get('engine') === settings.backend);
  const overlay = ref(false);
  let active: AbortController | undefined;
  let timer: number | undefined;
  let currentVoice = '';

  function selection() {
    return {
      voice: voiceId.value, scene: scene.value, level: level.value, seed: seed.value,
      renderer: renderer.value, file: localFile.value, ...settings,
    };
  }

  // Keep the last settled buffers by reference. Replacing a pending request
  // never changes the rollback point, even if the new mix is already decoded.
  function snapshot() {
    return {
      choice: selection(), chosen: engineChosen.value, currentVoice,
      clip: clip.value, denoised: denoised.value, noise: noise.value,
      achieved: achieved.value, fallback: fallback.value,
      status: clipStatus.value, process: processStatus.value,
      duration: playback.duration.value, position: playback.position.value,
    };
  }
  let settled = snapshot();

  function updateLink() {
    if (localFile.value) return;
    const url = new URL(location.href);
    if (engineChosen.value) url.searchParams.set('engine', settings.backend);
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

  function finish() {
    active = undefined;
    clearTimeout(timer);
    timer = undefined;
    overlay.value = false;
  }

  function cancel() {
    if (timer === undefined) return;
    active?.abort();
    finish();
    const { voice, scene: background, level: snr, seed: take, renderer: mix, file, ...previous } = settled.choice;
    voiceId.value = voice;
    scene.value = background;
    level.value = snr;
    seed.value = take;
    renderer.value = mix;
    localFile.value = file;
    Object.assign(settings, previous);
    engineChosen.value = settled.chosen;
    currentVoice = settled.currentVoice;
    clip.value = settled.clip;
    denoised.value = settled.denoised;
    noise.value = settled.noise;
    achieved.value = settled.achieved;
    fallback.value = settled.fallback;
    clipStatus.value = settled.status;
    processStatus.value = settled.process;
    playback.resetTimeline(settled.duration, settled.position);
    // A selection may have interrupted the initial, uncommitted load.
    if (settled.status === 'loading') void render(true, false);
  }

  function clipWorker() {
    return new Worker(new URL('./clip.worker.ts', import.meta.url), { type: 'module' });
  }

  async function prepare(signal: AbortSignal) {
    const file = localFile.value;
    const selectedVoice = voice.value.id;
    const position = !file && currentVoice === selectedVoice ? playback.position.value : 0;
    clipStatus.value = 'decoding';
    clip.value = noise.value = null;
    achieved.value = null;
    fallback.value = false;
    const options = { scene: scene.value, snr: level.value, seed: seed.value, renderer: renderer.value };
    const clean = file ? await decode(await file.arrayBuffer()) : await fetchSamples(`audio/${selectedVoice}.wav`, signal);
    signal.throwIfAborted();
    let samples = clean;
    if (!file && options.scene !== 'clean') {
      const bank: Record<string, Float32Array> = {};
      try {
        await Promise.all(assets(options).map(async name => {
          bank[name] = await fetchSamples(`noise/${name}.flac`, signal);
        }));
      } catch {
        signal.throwIfAborted();
        fallback.value = true;
        options.renderer = 'synthetic';
      }
      signal.throwIfAborted();
      const mix = await runWorker<ReturnType<typeof renderScene>>(clipWorker, { samples, options, bank }, signal);
      signal.throwIfAborted();
      samples = mix.samples;
      noise.value = mix.noise;
      achieved.value = mix.achieved;
    }
    clip.value = { samples, sampleRate, monitorGain: file ? 1 : monitorGain(selectedVoice) };
    currentVoice = file ? '' : selectedVoice;
    clipStatus.value = 'ready';
    playback.resetTimeline(samples.length / sampleRate, position);
    return clip.value;
  }

  // One gate for source and settings changes. Abort terminates the current
  // worker synchronously. Only the owner may publish results or close the gate.
  async function render(reload: boolean, transition = true) {
    active?.abort();
    const controller = active = new AbortController();
    const { signal } = controller;
    if (transition && timer === undefined) {
      settled.position = playback.position.value;
      timer = window.setTimeout(() => { overlay.value = true; }, 180);
    }
    playback.stopPlayback(playback.position.value);
    denoised.value = null;
    processStatus.value = { type: 'idle' };
    try {
      const { samples } = reload || !clip.value ? await prepare(signal) : clip.value;
      signal.throwIfAborted();
      const { backend } = settings;
      const progress = (percent: number) => {
        if (!signal.aborted) processStatus.value = { type: 'processing', percent };
      };
      if (backend !== 'rnnoise') processStatus.value = { type: 'loadingModel', engine: backend };
      const result = backend === 'rnnoise'
        ? await runWorker<RenderResult>(clipWorker, { samples, settings: { ...settings } }, signal)
        : backend === 'voice-isolator'
          ? await isolate(samples, signal, progress)
          : await enhance(backend, samples, signal, progress);
      signal.throwIfAborted();
      denoised.value = result.output;
      const speed = samples.length / sampleRate * 1000 / Math.max(0.1, result.elapsed);
      processStatus.value = { type: 'processed', elapsed: result.elapsed, speed };
    } catch (error) {
      if (signal.aborted) return;
      if (clip.value) processStatus.value = { type: 'processingFailed', error };
      else {
        clipStatus.value = 'unavailable';
        processStatus.value = { type: localFile.value ? 'decodeFailed' : 'sampleUnavailable' };
        console.warn(errorMessage(error));
      }
    } finally {
      if (active === controller) {
        finish();
        if (clip.value) updateLink();
        settled = snapshot();
      }
    }
  }

  watch(selection, (next, prev) => {
    const keys = Object.keys(next) as (keyof typeof next)[];
    // Restoring the snapshot must not start a second render.
    if (keys.every(key => next[key] === settled.choice[key])) {
      cancel();
      return;
    }
    if (next.backend !== prev.backend) engineChosen.value = true;
    const source = ['voice', 'scene', 'level', 'seed', 'renderer', 'file'] as const;
    void render(source.some(key => next[key] !== prev[key]));
  });
  onBeforeUnmount(() => {
    active?.abort();
    finish();
  });

  return {
    voiceId, voice, scene, level, seed, renderer, noise, achieved, fallback, localFile, clip, denoised, clipStatus, processStatus,
    engineChosen, overlay, cancel, loadClip: () => render(true, false), retry: () => render(true), ...playback,
  };
}
