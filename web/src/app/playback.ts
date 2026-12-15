import { onBeforeUnmount, ref, type Ref } from 'vue';
import { useMotion } from '../motion';
import type { Clip } from './types';

export type Track = 'before' | 'after' | 'noise';

export function clock(time: number) {
  return Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0');
}

export function usePlayback(clip: Ref<Clip | null>, denoised: Ref<Float32Array | null>, noise: Ref<Float32Array | null>) {
  const { reduced } = useMotion();
  // Seeking should not copy an entire recording for every thumb movement.
  const buffers = new WeakMap<Float32Array, AudioBuffer>();
  const position = ref(0);
  const duration = ref(1);
  const volume = ref(1);
  const activeTrack = ref<Track>();
  let context: AudioContext | undefined;
  let output: GainNode | undefined;
  let playing: AudioBufferSourceNode | undefined;
  let startedAt = 0;
  let animation = 0;
  let timer = 0;
  let request = 0;

  function currentTime() {
    return playing ? playing.context.currentTime - startedAt : position.value;
  }

  function stopPlayback(time = 0) {
    request++;
    cancelAnimationFrame(animation);
    clearTimeout(timer);
    if (playing) {
      playing.onended = null;
      playing.stop();
      playing.disconnect();
      playing = undefined;
    }
    activeTrack.value = undefined;
    position.value = Math.max(0, Math.min(time, duration.value));
  }

  function resetTimeline(seconds: number, offset = 0) {
    duration.value = seconds;
    stopPlayback(offset);
  }

  async function play(track: Track) {
    const pause = track === activeTrack.value;
    stopPlayback(currentTime());
    const samples = track === 'noise' ? noise.value : track === 'before' ? clip.value?.samples : denoised.value;
    if (pause || !clip.value || !samples?.length) return;
    const { sampleRate } = clip.value;
    const token = request;
    const ctx = context ??= new AudioContext();
    await ctx.resume();
    if (token !== request) return;
    let buffer = buffers.get(samples);
    if (!buffer) {
      buffer = ctx.createBuffer(1, samples.length, sampleRate);
      buffer.getChannelData(0).set(samples);
      buffers.set(samples, buffer);
    }

    if (!output) {
      output = ctx.createGain();
      output.connect(ctx.destination);
    }
    output.gain.cancelScheduledValues(ctx.currentTime);
    output.gain.value = volume.value * (clip.value.monitorGain ?? 1);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(output);
    source.onended = () => { if (source === playing) stopPlayback(); };
    if (position.value >= buffer.duration) position.value = 0;
    startedAt = ctx.currentTime - position.value;
    source.start(0, position.value);
    playing = source;
    activeTrack.value = track;

    function update() {
      position.value = Math.min(duration.value, currentTime());
      if (reduced.value) timer = window.setTimeout(update, 250);
      else animation = requestAnimationFrame(update);
    }
    update();
  }

  function seek(seconds: number) {
    const track = activeTrack.value;
    stopPlayback(seconds);
    if (track) void play(track);
  }

  function setVolume(value: number) {
    volume.value = Math.max(0, Math.min(1, value));
    if (output && context) output.gain.setTargetAtTime(volume.value * (clip.value?.monitorGain ?? 1), context.currentTime, .03);
  }

  onBeforeUnmount(() => {
    stopPlayback();
    if (context && context.state !== 'closed') void context.close();
  });

  return { position, duration, volume, activeTrack, stopPlayback, resetTimeline, play, seek, setVolume };
}
