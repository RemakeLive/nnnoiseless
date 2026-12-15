<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { formatNumber, locale, localizedHref, t } from '../i18n';
import { catalog } from './voiceCatalog';
import { scenes, type Renderer, type Scene } from './scenes';
import SceneIcon from './SceneIcon.vue';
import Picker from '../Picker.vue';

const voices = computed(() => {
  const names = new Intl.DisplayNames(locale.value, { type: 'language' });
  return [...catalog]
    .sort((a, b) => Number(!!a.title) - Number(!!b.title) || a.language.localeCompare(b.language, locale.value))
    .map(({ id, language, voice, model, lang, title }) => ({
      value: id, label: (title || language) + ' · ' + voice, lang, group: title ? language.split(' (')[0] : undefined,
      detail: model + ' · ' + lang.toUpperCase(), keywords: language + ' ' + names.of(lang),
    }));
});

const voice = defineModel<string>('voice', { required: true });
const alternate = computed(() => {
  const current = catalog.find(take => take.id === voice.value);
  const matches = catalog.filter(take => take.script === current?.script);
  if (current && matches.length > 1) return matches[(matches.indexOf(current) + 1) % matches.length];
});
const scene = defineModel<Scene>('scene', { required: true });
const level = defineModel<number>('level', { required: true });
const seed = defineModel<number>('seed', { required: true });
const renderer = defineModel<Renderer>('renderer', { required: true });
const props = defineProps<{
  ready: boolean; fallback: boolean; achieved: number | null; engine: string;
  solo: boolean; hasNoise: boolean;
}>();
defineEmits<{ preview: []; retry: [] }>();
function nextVoice() {
  const items = voices.value;
  const index = items.findIndex(item => item.value === voice.value);
  voice.value = items[(index + 1) % items.length].value;
}
const draft = ref(level.value);
const levels = [
  { value: 15, label: 'light' },
  { value: 6, label: 'medium' },
  { value: 0, label: 'heavy' },
];
const clean = computed(() => scene.value === 'clean');
const link = ref('');
const copied = ref(false);
const db = (value: number) => formatNumber(value, { maximumFractionDigits: 1, signDisplay: 'exceptZero' }) + ' dB';
watch(level, value => { draft.value = value; });
watch([voice, scene, level, renderer, seed, () => props.engine, () => props.fallback], () => {
  copied.value = false;
  link.value = '';
});
async function share() {
  const query = new URLSearchParams({
    voice: voice.value, scene: scene.value, seed: String(seed.value), snr: String(level.value),
    mix: props.fallback ? 'synthetic' : renderer.value, engine: props.engine,
  });
  const url = localizedHref('./index.html?' + query);
  try {
    await navigator.clipboard.writeText(url);
    copied.value = true;
  } catch { link.value = url; }
}
</script>

<template>
  <section id="library" class="library" :aria-label="t('studio.library.label')">
    <div class="source-control">
      <label for="voice">{{ t('studio.library.voice') }}</label>
      <div class="voice-control">
        <Picker id="voice" v-model="voice" :label="t('studio.library.voice')" :disabled="!ready" :options="voices" />
        <button id="btn-demo" type="button" :aria-label="t('studio.nextVoice')" :title="t('studio.nextVoice')" :disabled="!ready" @click="nextVoice">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>
        </button>
      </div>
      <div class="voice-links">
        <button v-if="alternate" id="same-script" class="link-button" type="button" :disabled="!ready"
          :title="t('studio.sameScript', { voice: alternate.voice })" :aria-label="t('studio.sameScript', { voice: alternate.voice })"
          @click="voice = alternate.id"><span aria-hidden="true">⇄</span> {{ alternate.voice }}</button>
        <button id="share" class="link-button" type="button" :disabled="!ready" @click="share">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 15 6-6m-4-3 2-2a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3"/></svg>
          <span role="status">{{ t(copied ? 'studio.mixer.copied' : 'studio.mixer.share') }}</span>
        </button>
      </div>
      <input v-if="link" :value="link" readonly :aria-label="t('studio.mixer.share')" @focus="($event.target as HTMLInputElement).select()">
    </div>
    <fieldset class="scene-bank">
      <legend>{{ t('studio.library.background') }}</legend>
      <div id="scenes">
        <button v-for="item in scenes" :key="item" type="button" :data-scene="item" :aria-pressed="item === scene"
          :disabled="!ready" @click="scene = item">
          <SceneIcon :scene="item" />
          <span>{{ t('studio.library.scenes.' + item) }}</span>
        </button>
      </div>
      <div class="scene-actions">
        <button id="solo" class="link-button" type="button" :aria-pressed="solo" :disabled="!hasNoise" @click="$emit('preview')">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3m13-1q4 4 0 8m3-11q7 7 0 14"/></svg>
          {{ t('studio.mixer.solo') }}
        </button>
        <button class="link-button" id="take" type="button" :disabled="clean || !ready" @click="seed = seed >= 999999 ? 2 : seed + 1">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h3c5 0 7 12 12 12h3m-3-3 3 3-3 3M3 18h3q3 0 4-3m4-6q2-3 4-3h3m-3-3 3 3-3 3"/></svg>
          {{ t('studio.mixer.take') }}
        </button>
        <button id="renderer" class="link-button" type="button" :disabled="clean || !ready"
          @click="fallback ? $emit('retry') : renderer = renderer === 'recorded' ? 'synthetic' : 'recorded'">
          {{ t(fallback ? 'studio.mixer.retry' : renderer === 'recorded' ? 'studio.mixer.legacy' : 'studio.mixer.recorded') }}
        </button>
      </div>
      <p v-if="fallback" class="fallback" role="status">{{ t('studio.mixer.fallback') }}</p>
    </fieldset>
    <div class="level-control">
      <div class="row">
        <label for="level">{{ t('studio.library.level') }}</label>
        <output for="snr">{{ clean ? '—' : db(draft) }}</output>
      </div>
      <select id="level" v-model="level" :disabled="!ready || clean">
        <option v-if="!levels.some(l => l.value === level)" :value="level">{{ db(level) }} SNR</option>
        <option v-for="item in levels" :key="item.value" :value="item.value">{{ t('studio.library.levels.' + item.label) }}</option>
      </select>
      <input id="snr" v-model.number="draft" :disabled="!ready || clean" type="range" min="-6" max="24" step="0.5"
        :aria-label="t('studio.mixer.snr')" :aria-valuetext="db(draft)" :style="{ '--level': (draft + 6) / .3 + '%' }" @change="level = draft">
      <p class="measured" id="actual-snr">{{ t('studio.mixer.measured') }} <b>{{ achieved === null ? '—' : db(achieved) }}</b></p>
    </div>
  </section>
</template>
