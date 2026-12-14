<script setup lang="ts">
import { computed } from 'vue';
import FrontierPlot from '../comparison/FrontierPlot.vue';
import { scoreModels } from '../comparison/frontier';
import { color, datasets, speed } from '../comparison/platforms';
import { clamp } from '../reveal';
import type { SceneId } from './soundtrack';

const props = defineProps<{ id: SceneId; seconds: number; enter: number; vertical: boolean; reduced: boolean }>();
const points = scoreModels(datasets.reference.filter(m => m.name !== 'RNNoise'), 'quality');
const names: Partial<Record<SceneId, string>> = { small: 'small', tono9: 'tono9', isolator: 'Voice Isolator' };
const focus = computed(() => points.find(p => p.model.name === names[props.id]));
const draw = computed(() => props.reduced || props.id !== 'map' ? 1 : clamp(props.seconds / 1.85));
</script>

<template>
  <div class="chart-scene">
    <h2>Speech fidelity <em>vs.</em> CPU time</h2>
    <div class="map-body">
      <div class="graphic">
        <FrontierPlot :width="vertical ? 560 : 915" :progress="draw" :points="points"
          :guides="reduced ? 1 : clamp(seconds / 2.4)" metric="quality" :selected="focus?.model.name ?? ''"/>
      </div>
      <aside :style="{ '--color': focus ? color(focus.model) : '#e85530', opacity: enter, transform: 'translateY(' + (1-enter)*18 + 'px)' }">
        <template v-if="focus">
          <h3>{{ focus.model.name }}</h3>
          <div><strong>{{ focus.score.toFixed(2) }}</strong><span>SI-SDR · dB</span></div>
          <div><strong>{{ speed(focus.model) }}</strong><span>real time</span></div>
          <small>{{ focus.cost.toFixed(focus.cost < .1 ? 3 : 2) }} s per second of audio</small>
        </template>
        <template v-else>
          <h3>How to read it</h3>
          <div :style="{ opacity: reduced || seconds >= 1.8 ? 1 : .45 }"><strong>↑</strong><span>Higher fidelity</span></div>
          <div :style="{ opacity: reduced || seconds >= 4.5 ? 1 : .45 }"><strong>←</strong><span>Less CPU time</span></div>
          <small>Green · High score within real time</small>
        </template>
      </aside>
    </div>
    <footer>Xeon 8259CL · VoiceBank–DEMAND p257 · 48 kHz</footer>
  </div>
</template>

<style scoped>
.chart-scene { width: 100%; }
h2 { font-size: 53px; line-height: 1.1; letter-spacing: -.055em; }
em { color: #aa4227; font-style: normal; }
.map-body { display: grid; grid-template-columns: 1fr 289px; gap: 16px; margin-top: 20px; }
.graphic, aside { border-radius: 14px; }
.graphic { background: white; padding: 12px 16px 4px; border: 1px solid #d0cbbf; }
.frontier-plot { margin: 0; pointer-events: none; }
.graphic :deep(svg) { font-size: 14px; }
.graphic :deep(.axis-title), .graphic :deep(.point-name) { font-size: 16px; }
.graphic :deep(.point-halo) { stroke-width: 3px; }
.graphic :deep(.point-name) { stroke: white; stroke-width: 4px; }
aside { display: flex; flex-direction: column; justify-content: space-between; padding: 24px; background: #24212a; color: white; }
h3 { font-size: 27px; letter-spacing: -.036em; }
h3::before { content: ''; display: inline-block; width: 13px; height: 13px; background: var(--color); border: 2px solid #fff9; margin-right: 10px; border-radius: 50%; }
strong { font-weight: 800; font-size: 55px; color: #e1f49f; letter-spacing: -.05em; line-height: 1.1; }
span { display: block; font-size: 21px; font-weight: 600; }
small { font: 17px/1.4 var(--mono); color: #f1edf5; }
footer { margin-top: 11px; color: #5b5753; font: 16px var(--mono); }
.vertical h2 { font-size: 43px; }
.vertical .map-body { grid-template-columns: 1fr; }
.vertical .graphic { padding: 16px 13px 6px; }
.vertical .graphic :deep(.point-name) { font-size: 15px; }
.vertical aside { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 20px 26px; }
.vertical h3, .vertical small { grid-column: 1/-1; }
.vertical footer { font-size: 19px; }
</style>
