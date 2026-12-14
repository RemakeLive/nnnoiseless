<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { locale } from '../i18n';
import { useMotion } from '../motion';
import { prepareFilm, type Film } from './soundtrack';
import FilmFrame from './FilmFrame.vue';

const params = new URLSearchParams(location.search);
const vertical = ref(params.get('tour') === 'vertical');
const render = params.get('render') === '1';
const back = new URL(location.href);
for (const key of ['tour', 'chapter', 'render']) back.searchParams.delete(key);
const film = shallowRef<Film>();
const audio = ref<HTMLAudioElement>();
const stage = ref<HTMLElement>();
const scale = ref(1);
const time = ref(0);
const playing = ref(false);
const failed = ref(false);
const { reduced } = useMotion();
const controller = new AbortController();
const observer = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  scale.value = Math.min(width / (vertical.value ? 720 : 1280), height / (vertical.value ? 1280 : 720));
});
let url = '';
let frame = 0;
const chapters = [
  ['hook', 'Opening'], ['before', 'Original'], ['after', 'Denoised'], ['question', 'The question'],
  ['study', 'The recordings'], ['map', 'Reading the chart'], ['small', 'small'], ['tono9', 'tono9'],
  ['isolator', 'Voice Isolator'], ['end', 'Your turn'],
];
const current = computed(() => film.value?.cues.filter(c => c.start <= time.value).at(-1));
const clock = (value: number) => Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0');

function updateUrl() {
  if (render) return;
  const next = new URL(location.href);
  next.searchParams.set('tour', vertical.value ? 'vertical' : 'wide');
  if (current.value) next.searchParams.set('chapter', current.value.id);
  history.replaceState(history.state, '', next);
}
function seek(value: number) {
  time.value = Math.max(0, Math.min(film.value?.duration ?? 0, value));
  if (!render && audio.value) audio.value.currentTime = time.value;
  updateUrl();
}
function jump(id: string) {
  seek(film.value?.cues.find(cue => cue.id === id)?.start ?? 0);
}
function tick() {
  if (!audio.value) return;
  const id = current.value?.id;
  time.value = audio.value.currentTime;
  if (id !== current.value?.id) updateUrl();
  if (playing.value) frame = requestAnimationFrame(tick);
}
function stop() {
  playing.value = false;
  cancelAnimationFrame(frame);
}
function toggle() {
  if (!audio.value || !film.value) return;
  if (!audio.value.paused) audio.value.pause();
  else {
    if (time.value >= film.value.duration - .01) seek(0);
    void audio.value.play().catch(() => { failed.value = true; });
  }
}
function keyboard(e: KeyboardEvent) {
  if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement ||
    e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) toggle();
  else if (e.key === 'ArrowRight') seek(time.value + 5);
  else if (e.key === 'ArrowLeft') seek(time.value - 5);
  else return;
  e.preventDefault();
}
onMounted(async () => {
  locale.value = 'en';
  document.title = 'Hear that fan? · nnnoiseless';
  window.addEventListener('keydown', keyboard);
  observer.observe(stage.value!);
  try {
    const result = await prepareFilm(controller.signal);
    if (controller.signal.aborted) return;
    url = URL.createObjectURL(result.audio);
    audio.value!.src = url;
    film.value = result;
    jump(params.get('chapter') ?? 'hook');
  } catch { failed.value = true; }
});
onBeforeUnmount(() => {
  controller.abort();
  observer.disconnect();
  window.removeEventListener('keydown', keyboard);
  stop();
  audio.value?.pause();
  if (url) URL.revokeObjectURL(url);
});
</script>

<template>
  <main class="player" :class="{ render, portrait: vertical }">
    <h1 class="sr-only">Hear that fan? A narrated tour of the denoising lab</h1>
    <header v-if="!render">
      <a :href="back.href">← Back to the lab</a>
      <select v-if="film" aria-label="Jump to chapter" :value="current?.id"
        @change="jump(($event.target as HTMLSelectElement).value)">
        <option v-for="[id, title] in chapters" :value="id" :key="id">{{ title }}</option>
      </select>
      <button type="button" :aria-pressed="vertical" @click="vertical = !vertical; updateUrl()">
        {{ vertical ? '9:16 · Vertical' : '16:9 · Wide' }} ⇄
      </button>
    </header>
    <div ref="stage" class="stage" @click="toggle">
      <p v-if="failed" role="alert">Couldn’t load the tour. <a href="">Retry</a></p>
      <FilmFrame v-else-if="film" :film="film" :time="time" :vertical="vertical" :reduced="!render && reduced"
        :still="!playing && !render && time === current?.start" :style="{ transform: 'scale(' + scale + ')' }" :inert="true" />
      <p v-else role="status">Preparing audio…</p>
    </div>
    <p v-if="film && !render" class="sr-only">{{ film.captions.map(c => c.text).join(' ') }}</p>
    <audio ref="audio" @play="playing = true; tick()" @pause="stop" @ended="stop(); time = film?.duration ?? 0"/>
    <div v-if="film" class="controls" :data-captions="render ? JSON.stringify(film.captions) : undefined">
      <button class="play" type="button" @click="toggle">{{ playing ? 'Pause' : time >= film.duration ? 'Replay' : 'Play' }}</button>
      <input type="range" min="0" :max="film.duration" step="any" :value="time" aria-label="Tour position"
        @input="seek(($event.target as HTMLInputElement).valueAsNumber)"/>
      <span>{{ clock(time) }} / {{ clock(film.duration) }}</span>
      <button v-if="!render" type="button" @click="seek(0)">Restart</button>
      <button v-if="!render && stage?.requestFullscreen" type="button" aria-label="Fullscreen"
        @click="stage.requestFullscreen()">⛶</button>
    </div>
  </main>
</template>

<style>
:root { --wave-before: #ff8866; --wave-after: #e6f6a4; --grid: #ffffff2c; }
.player { min-height: 100dvh; background: #171619; color: white; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.player > header, .controls { display: flex; align-items: center; gap: 16px; width: min(94vw, 1160px); justify-content: space-between; font-size: 14px; }
.player button, .player select { padding: 9px 13px; border: 1px solid #ffffff45; background: #302f32; color: inherit; cursor: pointer; border-radius: 6px; font: inherit; font-weight: 750; }
.player select { width: auto; max-width: 38vw; font-size: 14px; }
.player select:hover { background: #444146; }
.stage:fullscreen { background: #171619; }
.stage:fullscreen .film { top: 50%; left: 50%; translate: -50% -50%; transform-origin: center; }
.stage { position: relative; overflow: hidden; aspect-ratio: 16 / 9; width: min(100vw, (100dvh - 144px) * 16 / 9); cursor: pointer; display: grid; place-items: center; }
.portrait .stage { aspect-ratio: 9 / 16; width: min(100vw, (100dvh - 144px) * 9 / 16); }
.player .play { background: var(--acid); color: #222; min-width: 82px; }
.controls input { min-width: 0; flex: 1; accent-color: var(--accent); }
.controls span { font: 12px var(--mono); }
.render .controls { display: none; }
.render .stage { width: 100vw; }
@media (max-width: 540px) { .controls { gap: 6px; } .player > header { gap: 5px; font-size: 12px; }
  .player select, .player button { font-size: 12px; padding: 8px 5px; }
  .player > header a { min-width: 60px; }
  .controls .play { min-width: 55px; }
  .controls button:nth-of-type(2) { display: none; }
}
</style>
