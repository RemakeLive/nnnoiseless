import { audioContext } from './audio';
import { state } from './state';
import { ui } from './ui';

// Seeking should not copy an entire recording for every thumb movement.
const buffers = new WeakMap<Float32Array, AudioBuffer>();
let startedAt = 0;
let offset = 0;
let animation = 0;
let request = 0;

function clock(time: number) {
  return Math.floor(time / 60) + ':' + String(Math.floor(time % 60)).padStart(2, '0');
}

function showPosition(seconds: number) {
  const duration = Number(ui.seek.max);
  const progress = Math.min(100, seconds * 100 / duration) + '%';
  ui.position.textContent = clock(seconds);
  ui.seek.value = String(seconds);
  ui.seek.setAttribute('aria-valuetext', clock(seconds) + ' of ' + clock(duration));
  ui.seek.style.setProperty('--level', progress);
  ui.waveforms.style.setProperty('--progress', progress);
}

function setActive(active?: HTMLButtonElement) {
  for (const button of [ui.playBefore, ui.playAfter]) {
    button.dataset.active = String(button === active);
    button.setAttribute('aria-label', (button === active ? 'Pause ' : 'Play ') +
      (button === ui.playBefore ? 'original' : 'denoised'));
  }
}

function currentTime() {
  return state.playing ? state.playing.context.currentTime - startedAt : offset;
}

export function stopPlayback(time = 0) {
  request++;
  cancelAnimationFrame(animation);
  if (state.playing) {
    state.playing.onended = null;
    state.playing.stop();
    state.playing.disconnect();
    state.playing = null;
  }
  offset = time;
  setActive();
  showPosition(time);
}

export function resetTimeline(duration: number, position = 0) {
  ui.seek.max = String(duration);
  ui.seek.disabled = false;
  ui.duration.textContent = clock(duration);
  stopPlayback(position);
}

export async function play(button: HTMLButtonElement) {
  const pause = button.dataset.active === 'true';
  stopPlayback(currentTime());
  const clip = state.clip;
  const samples = button === ui.playBefore ? clip?.samples : state.denoised;
  if (pause || !clip || !samples) return;
  const token = request;
  const ctx = audioContext();
  await ctx.resume();
  if (token !== request) return;
  let buffer = buffers.get(samples);
  if (!buffer) {
    buffer = ctx.createBuffer(1, samples.length, clip.sampleRate);
    buffer.getChannelData(0).set(samples);
    buffers.set(samples, buffer);
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.connect(ctx.destination);
  source.onended = () => { if (source === state.playing) stopPlayback(); };
  if (offset >= buffer.duration) offset = 0;
  startedAt = ctx.currentTime - offset;
  source.start(0, offset);
  state.playing = source;
  setActive(button);
  function update() {
    showPosition(currentTime());
    animation = requestAnimationFrame(update);
  }
  update();
}

export function seek(seconds: number) {
  const active = state.playing && (ui.playBefore.dataset.active === 'true' ? ui.playBefore : ui.playAfter);
  stopPlayback(seconds);
  if (active) void play(active);
}
