<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { t } from '../i18n';
import { datasets, number, publishedRooms, speed, type Platform } from './platforms';

const props = defineProps<{ platform: Platform; platformName: string; hiddenModels: Set<string> }>();
const metrics = [
  ['quality', 'dB', true], ['speed', 'realtime', true], ['narrow', 'dB', true],
  ['ms', 'ms', false], ['mib', 'MiB', false], ['latency', 'ms', false],
  ['tail', 'RMS × 10⁻⁶', false], ['pause', 'RMS × 10⁻⁶', false], ['clean', 'dB', true],
  ['sig', 'DNSMOS SIG', true], ['ovrl', 'DNSMOS OVRL', true], ['clip', 'samples', false], ['mb', 'MB', false],
] as const;

const cards = computed(() => metrics.flatMap(([key, unit, higher]) => {
  const fromRooms = !['quality', 'speed', 'latency', 'mb'].includes(key);
  const models = props.platform === 'reference' && fromRooms ? publishedRooms : datasets[props.platform];
  const entries = models.flatMap(m => {
    const value = m[key];
    return value == null || props.hiddenModels.has(m.name) ? [] : [{ m, value }];
  }).sort((a, b) => higher ? b.value - a.value : a.value - b.value);
  if (!entries.length) return [];

  const details = [
    unit === 'realtime' || unit === 'samples' ? t('frontier.metrics.' + unit) : unit,
    t(higher ? 'frontier.higher' : 'frontier.lower'),
  ];
  const floor = key === 'tail' ? 1e-6 : key === 'mb' ? .05 : 0;
  if (floor) details.push(t(key === 'tail' ? 'frontier.logEcho' : 'frontier.logSize'));
  const max = Math.max(...entries.map(e => e.value));
  const rows = entries.map(({ m, value }) => {
    const ratio = floor ? Math.log(Math.max(value, floor) / floor) / Math.log(max / floor) : max ? value / max : 0;
    const scaled = key === 'tail' || key === 'pause' ? +(value * 1e6).toFixed(1) : key === 'ms' ? +value.toFixed(1) : value;
    return { name: m.name, best: value === entries[0].value, width: ratio * 100 + '%', text: key === 'speed' ? speed(m) : number(scaled) };
  });
  return [{ key, details: details.join(' · '), rows }];
}));

// A single sticky card replaces the repeated grid: scrolling through the tall
// track advances the metric on display, so the section occupies one visual
// element instead of a wall of repeated cards.
const STEP_VH = 45;
const scrolly = ref<HTMLElement>();
const index = ref(0);
let frame = 0;

function update() {
  frame = 0;
  const el = scrolly.value;
  if (!el || !cards.value.length) return;
  const travel = el.offsetHeight - window.innerHeight;
  if (travel <= 0) {
    index.value = 0;
    return;
  }
  const progress = Math.min(1, Math.max(0, -el.getBoundingClientRect().top / travel));
  index.value = Math.min(cards.value.length - 1, Math.floor(progress * cards.value.length));
}
function onScroll() {
  if (!frame) frame = requestAnimationFrame(update);
}
onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('resize', onScroll);
  if (frame) cancelAnimationFrame(frame);
});

const current = computed(() => cards.value[Math.min(index.value, Math.max(0, cards.value.length - 1))]);
const counter = computed(() => `${Math.min(index.value + 1, cards.value.length)} / ${cards.value.length}`);
</script>

<template>
  <h3 id="measurements" v-if="cards.length" class="research-heading">{{ t('frontier.measurements') }}</h3>
  <p v-if="cards.length" id="dimension-source" class="evidence-note">
    {{ platform === 'reference' ? t('frontier.referenceNote') : t('frontier.runtimeNote', { platform: platformName }) }}
  </p>
  <div v-if="cards.length" id="dimensions" ref="scrolly" :style="{ height: cards.length * STEP_VH + 100 + 'vh' }">
    <div class="dimensions-sticky">
      <Transition name="dim-swap" mode="out-in">
        <article :key="current.key" class="dimension dimension-featured" :data-metric="current.key">
          <div class="dimension-head">
            <h4 aria-live="polite">{{ t('frontier.metrics.' + current.key) }}</h4>
            <span class="dimension-counter" aria-hidden="true">{{ counter }}</span>
          </div>
          <p>{{ current.details }}</p>
          <div v-for="row in current.rows" :key="row.name" class="dimension-row" :class="{ best: row.best }">
            <span>{{ row.name }}<span v-if="row.best" class="sr-only"> · {{ t('frontier.best') }}</span></span>
            <span class="dimension-bar" :style="{ width: row.width }"></span>
            <span>{{ row.text }}</span>
          </div>
        </article>
      </Transition>
      <div class="dimensions-progress" aria-hidden="true">
        <span
          v-for="(card, position) in cards" :key="card.key"
          class="dimensions-dot" :class="{ active: position === index }"
        ></span>
      </div>
    </div>
  </div>
</template>
