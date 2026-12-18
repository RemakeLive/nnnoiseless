<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import Picker from '../Picker.vue';
import { active } from '../presentation/Timeline';
import { editions, line, rates, sequence, track, type Edition, type Language } from './editions';
import { flagship, label, tourTitle } from './lineup';
import { locale } from '../i18n';
import { subtitleCodes, subtitleFromQuery, subtitleNames } from './subtitles';
import { useMotion } from '../motion';
import { prepareFilm, type Film } from './soundtrack';
import FilmFrame from './FilmFrame.vue';

const params = new URLSearchParams(location.search);
const vertical = ref(params.get('tour') === 'vertical');
const render = params.get('render') === '1';
const ui = locale.value;
const es = ui === 'es';
const voice = ref<Language>(params.get('voice') === 'es' ? 'es' : 'en');
const subtitle = ref(subtitleFromQuery(params.get('sub'), ui));
const transcriptLang = computed(() => subtitle.value === 'off' ? voice.value : subtitle.value);
const edition = ref<Edition>(editions.find(id => id === params.get('cut')) ?? 'main');
const rate = ref(rates.find(x => String(x) === params.get('rate')) ?? 1);
const back = new URL(location.href);
for (const key of ['tour', 'chapter', 'render', 'cut', 'rate', 'voice', 'sub', 'music']) back.searchParams.delete(key);
const film = shallowRef<Film>();
const captions = computed(() => film.value?.captionTracks[transcriptLang.value]);
const transcript = computed(() => captions.value?.map(c => c.text).join(' '));
const renderTracks = computed(() => render && film.value ? JSON.stringify(film.value.captionTracks) : undefined);
const audio = ref<HTMLAudioElement>();
const stage = ref<HTMLElement>();
const scale = ref(1);
const time = ref(0);
const playing = ref(false);
const failed = ref(false);
const { reduced } = useMotion();
let controller = new AbortController();
let pointerSelect = false;
const observer = new ResizeObserver(([entry]) => {
  const { width, height } = entry.contentRect;
  scale.value = Math.min(width / (vertical.value ? 720 : 1280), height / (vertical.value ? 1280 : 720));
});
let url = '';
let frame = 0;
const current = computed(() => film.value && active(film.value.cues, time.value));
const cuts = computed(() => editions.map((id, i) => ({
  id, name: (es ? ['Principal', 'Corto', 'Reel', 'Técnico', 'Bucle', 'Escuchas'] :
    ['Main', 'Short', 'Reel', 'Technical', 'Loop', 'Samples'])[i] + ' · ' + clock(sequence(id).duration),
})));
const clock = (value: number) => Math.floor(value / 60) + ':' + String(Math.floor(value % 60)).padStart(2, '0');
const chapters = computed(() => (film.value?.cues ?? []).map(({ id, start }) => {
  const sample = track(id);
  const group = sample ? (es ? 'Escucha' : 'Listen') : undefined;
  let title = sample ? label(sample) : '';
  if (id === 'before') title = 'Original → ' + sample;
  else if (!sample) title = line(id)[es ? 'es' : 'en'].replace('|', ' ');
  return { value: id, label: title, group, badge: clock(start), keywords: id };
}));

function updateUrl() {
  if (render) return;
  const next = new URL(location.href);
  next.searchParams.set('tour', vertical.value ? 'vertical' : 'wide');
  next.searchParams.set('lang', ui);
  next.searchParams.set('voice', voice.value);
  next.searchParams.set('sub', subtitle.value);
  next.searchParams.set('cut', edition.value);
  next.searchParams.set('rate', String(rate.value));
  if (current.value) next.searchParams.set('chapter', current.value.id);
  history.replaceState(history.state, '', next);
}
function seek(value: number) {
  time.value = Math.max(0, Math.min(film.value?.duration ?? 0, value));
  if (!render && audio.value) audio.value.currentTime = time.value;
  updateUrl();
}
function jump(id: string) {
  const target = id === 'listen' ? 'hear-' + flagship.id : id === 'after' ? 'before' : id;
  seek(film.value?.cues.find(cue => cue.id === target)?.start ?? 0);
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
  pointerSelect = false;
  if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement ||
    e.altKey || e.metaKey || e.ctrlKey) return;
  if (e.code === 'Space' && !(e.target instanceof HTMLButtonElement)) toggle();
  else if (e.key === 'ArrowRight') seek(time.value + 5);
  else if (e.key === 'ArrowLeft') seek(time.value - 5);
  else return;
  e.preventDefault();
}
function pointerDown(e: PointerEvent) {
  pointerSelect = e.target instanceof HTMLSelectElement;
}
function releaseSelect(e: Event) {
  if (!pointerSelect) return;
  pointerSelect = false;
  if (e.target instanceof HTMLElement) e.target.blur();
  stage.value?.focus({ preventScroll: true });
}
function changeRate() {
  if (audio.value) audio.value.playbackRate = rate.value;
  updateUrl();
}
async function load(chapter?: string) {
  controller.abort();
  controller = new AbortController();
  const { signal } = controller;
  audio.value?.pause();
  stop();
  film.value = undefined;
  failed.value = false;
  locale.value = voice.value;
  document.title = tourTitle + ' · nnnoiseless';
  try {
    const result = await prepareFilm(edition.value, voice.value, signal, params.get('music') !== 'off');
    if (signal.aborted) return;
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(result.audio);
    audio.value!.src = url;
    audio.value!.playbackRate = rate.value;
    film.value = result;
    jump(chapter ?? 'before');
  } catch (error) {
    if (!signal.aborted) { console.error(error); failed.value = true; }
  }
}
onMounted(() => {
  window.addEventListener('keydown', keyboard);
  window.addEventListener('pointerdown', pointerDown, true);
  observer.observe(stage.value!);
  void load(params.get('chapter') ?? undefined);
});
onBeforeUnmount(() => {
  controller.abort();
  observer.disconnect();
  window.removeEventListener('keydown', keyboard);
  window.removeEventListener('pointerdown', pointerDown, true);
  stop();
  audio.value?.pause();
  if (url) URL.revokeObjectURL(url);
});
</script>

<template>
  <main class="player" :lang="es ? 'es' : 'en'" :class="{ render, portrait: vertical }">
    <h1 class="sr-only">{{ tourTitle }}</h1>
    <header v-if="!render">
      <a :href="back.href">← {{ es ? 'Laboratorio' : 'Back to lab' }}</a>
      <select class="edition" v-model="edition" :aria-label="es ? 'Edición' : 'Edition'" @change="releaseSelect($event); load()">
        <option v-for="cut in cuts" :value="cut.id" :key="cut.id">{{ cut.name }}</option>
      </select>
      <Picker v-if="film" id="chapters" class="jump" :label="es ? 'Capítulo' : 'Jump to chapter'"
        :options="chapters" :model-value="current?.id" @update:model-value="jump"/>
      <select id="narration" v-model="voice" :aria-label="es ? 'Idioma de la voz' : 'Narration language'" @change="releaseSelect($event); load(current?.id)">
        <option value="en">{{ es ? 'Voz · Inglés' : 'Voice · English' }}</option>
        <option value="es">{{ es ? 'Voz · Español' : 'Voice · Spanish' }}</option>
      </select>
      <select id="subtitles" v-model="subtitle" :aria-label="es ? 'Subtítulos' : 'Subtitles'" @change="releaseSelect($event); updateUrl()">
        <option value="off">{{ es ? 'CC · Desactivados' : 'CC · Off' }}</option>
        <option v-for="code in subtitleCodes" :key="code" :value="code" :lang="code">CC · {{ subtitleNames[code] }}</option>
      </select>
      <button type="button" :aria-pressed="vertical" @click="vertical = !vertical; updateUrl()">
        {{ vertical ? '9:16 · Vertical' : es ? '16:9 · Horizontal' : '16:9 · Wide' }} ⇄
      </button>
    </header>
    <div ref="stage" class="stage" tabindex="-1" @click="toggle">
      <p v-if="failed" role="alert">{{ es ? 'Falló el audio.' : 'Audio unavailable.' }} <a href="">{{ es ? 'Reintentar' : 'Retry' }}</a></p>
      <FilmFrame v-else-if="film" :film="film" :subtitle="subtitle" :time="time" :vertical="vertical" :reduced="!render && reduced"
        :still="!playing && !render && time === current?.start" :style="{ transform: 'scale(' + scale + ')' }" :inert="true" />
      <p v-else role="status">{{ es ? 'Preparando audio…' : 'Preparing audio…' }}</p>
    </div>
    <p v-if="film && !render" class="sr-only" dir="auto" :lang="transcriptLang">{{ transcript }}</p>
    <audio ref="audio" :loop="edition === 'loop'" @play="playing = true; tick()" @pause="stop" @ended="stop(); time = film?.duration ?? 0"/>
    <div v-if="film" class="controls" :data-voice="voice" :data-sub="subtitle" :data-caption-lang="transcriptLang"
      :data-cues="render ? JSON.stringify(film.cues) : undefined" :data-captions="render ? JSON.stringify(captions) : undefined"
      :data-caption-tracks="renderTracks">
      <button class="play" type="button" @click="toggle">{{ playing ? (es ? 'Pausa' : 'Pause') : time >= film.duration ? (es ? 'Repetir' : 'Replay') : (es ? 'Iniciar' : 'Play') }}</button>
      <input type="range" min="0" :max="film.duration" step="any" :value="time" :aria-label="es ? 'Posición' : 'Tour position'"
        @input="seek(($event.target as HTMLInputElement).valueAsNumber)"/>
      <span>{{ clock(time) }} / {{ clock(film.duration) }}</span>
      <select v-if="!render" v-model.number="rate" :aria-label="es ? 'Velocidad' : 'Playback speed'" @change="releaseSelect($event); changeRate()">
        <option v-for="r in rates" :key="r" :value="r">{{ r }}×</option>
      </select>
      <a v-if="!render" class="try" :href="'./index.html?engine=' + flagship.id + '&amp;lang=' + ui">{{ es ? 'Probar' : 'Try' }} {{ flagship.id }} ↗</a>
      <button v-if="!render && stage?.requestFullscreen" type="button" :aria-label="es ? 'Pantalla completa' : 'Fullscreen'"
        @click="stage.requestFullscreen()">⛶</button>
    </div>
  </main>
</template>

<style>
:root { --wave-before: #ff8866; --wave-after: #e6f6a4; --grid: #ffffff2c; }
.player { min-height: 100dvh; background: #171619; color: white; color-scheme: dark; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; }
.player > header, .controls { display: flex; align-items: center; gap: 16px; width: min(94vw, 1160px); justify-content: space-between; font-size: 14px; }
.player :is(button, select, input, a):focus-visible { outline-color: var(--acid); outline-offset: 3px; }
.player button, .player select { padding: 9px 13px; border: 1px solid #ffffff45; background: #302f32; color: inherit; cursor: pointer; border-radius: 6px; font: inherit; font-weight: 750; }
.player select { width: auto; max-width: 38vw; font-size: 14px; }
.player select:hover { background: #444146; }
.player select option { background: #302f32; color: white; }
.stage:fullscreen { background: #171619; }
.stage:fullscreen .film { top: 50%; left: 50%; translate: -50% -50%; transform-origin: center; }
.stage { position: relative; overflow: hidden; aspect-ratio: 16 / 9; width: min(100vw, (100dvh - 144px) * 16 / 9); cursor: pointer; display: grid; place-items: center; }
.stage:focus { outline: none; }
.portrait .stage { aspect-ratio: 9 / 16; width: min(100vw, (100dvh - 144px) * 9 / 16); }
.player .play { background: var(--acid); color: #222; min-width: 82px; }
.controls input { min-width: 0; flex: 1; accent-color: var(--accent); }
.controls span { font: 12px var(--mono); }
.render .controls { display: none; }
.render .stage { width: 100vw; }
.player .jump { flex: 1; width: 0; min-width: 0; }
.player .jump .picker-trigger { color: white; border-color: #ffffff45; background: #302f32; min-height: 38px; }
.player .jump .picker-trigger:enabled:is(:hover,[aria-expanded=true]) { background: #444146; }
.player .jump .picker-trigger .meta { color: var(--acid); }
.player .try { color: var(--acid); }
@media (max-width: 1030px) {
  .player > header {
    display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) auto; gap: 6px;
    grid-template-areas: "back edition format" "chapters voice subtitles";
  }
  .player > header a { grid-area: back; }
  .player .edition { grid-area: edition; }
  .player .jump { grid-area: chapters; width: 100%; max-width: none; }
  .player #narration { grid-area: voice; }
  .player #subtitles { grid-area: subtitles; }
  .player > header > button { grid-area: format; }
  .player .jump .picker-trigger { font-size: 12px; min-height: 34px; }
  .player select, .player button,.player > header { font-size: 12px; }
  .player select, .player button { padding: 8px 5px; max-width: 100%; min-width: 0; }
  .controls { gap: 6px; }
  .controls .play { min-width: 49px; }
  .player .try { display: none; }
  .stage { width: min(100vw, (100dvh - 175px) * 16 / 9); }
  .portrait .stage { width: min(100vw, (100dvh - 175px) * 9 / 16); }
  .render .stage { width: 100vw; }
}
@media (max-width: 610px) {
  .player > header {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    grid-template-areas: "back format" "edition voice" "chapters subtitles";
  }
  .player .jump .picker-trigger { gap: 4px; padding: 0 6px; }
  .player .jump .picker-trigger .meta { font-size: 10px; }
  .player:not(.render) .stage { width: min(100vw, (100dvh - 212px) * 16 / 9); }
  .player.portrait:not(.render) .stage { width: min(100vw, (100dvh - 212px) * 9 / 16); }
}
@media (pointer: coarse) {
  .player select { font-size: 16px; }
}
</style>
