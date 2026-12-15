<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, watch } from 'vue';
import { locale, localizedHref, t } from '../i18n';
import { decodeTake, splitReel } from '../presentation/recordings';
import Spectrogram from '../presentation/Spectrogram.vue';
import { datasets, localReference } from './platforms';
import { format } from './ui';
import names from '../tour/tracks.json';
import published from './published.json';

const lang = computed(() => locale.value === 'es' ? 'es' : 'en');
const selected = ref('');
const playing = ref('');
const loading = ref(false);
const failed = ref(false);
const clips = shallowRef<Record<string, Float32Array>>({});
const models = names.slice(1).map(id => {
  const name = id === 'inworld' ? 'Voice Isolator' : id;
  const row = datasets.reference.find(m => m.name === name);
  const quality = row?.quality ?? published.validation.rows.find(m => m.id === id)!.mean;
  return { id, quality, local: localReference.has(name) };
}).sort((a, b) => b.quality - a.quality);
const label = (id: string) => id === 'original' ? t('research.preview.original') : id === 'inworld' ? 'Inworld' : id;
let context: AudioContext | undefined;
let source: AudioBufferSourceNode | undefined;
let controller: AbortController | undefined;

function stop() {
  controller?.abort();
  source?.stop();
  source = undefined;
  playing.value = '';
  loading.value = false;
}
function dispose() {
  stop();
  void context?.close();
  context = undefined;
  clips.value = {};
  selected.value = '';
  failed.value = false;
}
watch(lang, dispose);
onBeforeUnmount(dispose);

async function play(id: string) {
  const repeat = id === playing.value;
  stop();
  if (repeat) return;
  const { signal } = controller = new AbortController();
  playing.value = selected.value = id;
  failed.value = false;
  try {
    context ??= new AudioContext({ sampleRate: 48000 });
    const ctx = context;
    await ctx.resume();
    signal.throwIfAborted();
    if (!clips.value[id]) {
      loading.value = true;
      clips.value = splitReel(await decodeTake(ctx, lang.value, 'listening', signal), ctx.sampleRate * 2);
      loading.value = false;
    }
    const clip = clips.value[id];
    const buffer = ctx.createBuffer(1, clip.length, ctx.sampleRate);
    buffer.getChannelData(0).set(clip);
    source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    source.connect(gain).connect(ctx.destination);
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0, now).linearRampToValueAtTime(1, now + .01)
      .setValueAtTime(1, now + buffer.duration - .01).linearRampToValueAtTime(0, now + buffer.duration);
    source.onended = () => { if (!signal.aborted) { playing.value = ''; source = undefined; } };
    source.start(now);
  } catch {
    if (!signal.aborted) { failed.value = true; stop(); }
  }
}
</script>

<template>
  <section class="audition" :aria-label="t('studio.clip.label')">
    <div class="sample">
      <div class="take">
        <h4>{{ t('studio.clip.label') }}</h4>
        <p>{{ lang.toUpperCase() }} · {{ t('studio.library.scenes.fan') }} · +6 dB SNR</p>
        <button type="button" data-track="original" :aria-pressed="playing === 'original'" @click="play('original')">
          {{ playing === 'original' ? '■' : '▶' }} {{ label('original') }}
        </button>
      </div>
      <div class="spectrum">
        <Spectrogram v-if="clips[selected]" :samples="clips[selected]" :rgb="[224,243,148]"/>
        <b v-if="clips[selected]">{{ label(selected) }}</b>
      </div>
      <a :href="localizedHref('./comparison.html?tour=wide&amp;cut=tech&amp;chapter=listen&amp;voice=' + lang)">{{ t('research.hero.tour') }} ↗</a>
    </div>
    <p v-if="failed || loading" role="status">{{ t('studio.clip.status.' + (loading ? 'loading' : 'unavailable')) }}</p>
    <p class="legend">VoiceBank–DEMAND · p257 · 431 · SI-SDR ↑ · 48 kHz</p>
    <div class="models">
      <button v-for="m in models" :key="m.id" type="button" :data-track="m.id" :aria-pressed="m.id === playing"
        :class="{ selected: m.id === selected }" @click="play(m.id)">
        <b><span aria-hidden="true">{{ m.id === playing ? '■' : '▶' }}</span> {{ label(m.id) }}</b>
        <span>{{ format(m.quality, 2) }} dB <small v-if="m.local">{{ t('frontier.localTag') }}</small></span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.audition { scroll-margin-top: 65px; padding: clamp(14px, 2vw, 24px); color: white; background: #23212a; border-radius: 10px 10px 0 0; }
h4,p { margin: 0; }
h4 { font-size: 1.3rem; letter-spacing: -.04em; }
.sample,.take { display: flex; gap: 16px; align-items: center; flex-wrap: wrap; }
.sample { min-height: 64px; }
.take p,.legend { font: 13px/1.5 var(--mono); color: #e3dfe5; }
.sample a { color: var(--acid); font-weight: 750; margin-left: auto; }
.spectrum { flex: 1; min-width: 140px; position: relative; height: 62px; }
.spectrum:empty { background: linear-gradient(transparent 49%, #ffffff38 49% 51%, transparent 51%); }
.spectrum canvas { width: 100%; display: block; height: 62px; }
.spectrum b { position: absolute; left: 0; bottom: 0; font: 13px var(--mono); padding: 3px 7px; background: #23212aef; }
.legend { border-top: 1px solid #ffffff30; margin: 12px 0; padding-top: 16px; }
.models { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; }
button { color: white; background: #33313c; border: 1px solid #635f6e; padding: 10px 13px; font: 14px var(--font-sans);
  text-align: left; border-radius: 6px; cursor: pointer; }
button b { display: block; font-size: 1rem; margin-bottom: 3px; }
button b span { font-size: .78rem; }
button small { font: 12px var(--mono); }
button.selected,button:hover { border-color: var(--acid); }
button:focus-visible { outline-color: var(--accent); }
button[aria-pressed=true] { background: var(--acid); color: #23212a; }
@media (max-width: 850px) {
  .models { grid-template-columns: repeat(2, 1fr); }
  .take { gap: 10px; }
  button { padding: 9px; }
  .sample a { margin-left: 0; }
}
</style>
