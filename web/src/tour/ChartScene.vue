<script setup lang="ts">
import { computed } from 'vue';
import AnimatedNumber from '../presentation/AnimatedNumber.vue';
import FrontierPlot from '../comparison/FrontierPlot.vue';
import { scoreModels, layout } from '../comparison/frontier';
import { color } from '../comparison/platforms';
import { clamp, easeOut } from '../reveal';
import ChartCamera from '../presentation/ChartCamera.vue';
import { reference, clips } from './results';
import { flagship, teacher } from './lineup';

const props = defineProps<{ seconds: number; vertical: boolean; es: boolean; map: boolean; reduced: boolean }>();
const points = scoreModels(reference, 'quality');
const lead = points.find(p => p.model.name === flagship.id)!;
const fill = computed(() => easeOut((props.seconds - .32) / 2.08));
const width = computed(() => props.vertical ? 560 : 915);
const dot = computed(() => layout(points, width.value, true).dots.find(d => d.names.includes(flagship.id))!);
const zoom = computed(() => props.map || props.reduced ? 1 : 1 + .29 * easeOut((props.seconds-.12)/.68) * (1-easeOut((props.seconds-1.24)/.62)));
const n = (x: number, d: number) => x.toLocaleString(props.es ? 'es' : 'en', { minimumFractionDigits: d, maximumFractionDigits: d });
</script>

<template>
  <div class="chart-scene">
    <h2>{{ es ? 'Fidelidad' : 'Speech fidelity' }} <em>×</em> {{ vertical ? 'CPU' : es ? 'tiempo de CPU' : 'CPU time' }}</h2>
    <div class="map-body">
      <ChartCamera :x="dot.x/width" :y="dot.y/429" :zoom="zoom" class="graphic">
        <FrontierPlot :width="width" :progress="map ? clamp(seconds / 1.2) : 1" :points="points"
          :guides="clamp(seconds / 1.2)" metric="quality" :selected="map ? '' : flagship.id"/>
      </ChartCamera>
      <aside :style="{ '--color': color(lead.model) }">
        <template v-if="!map">
          <h3>{{ flagship.id }}</h3>
          <div><strong>{{ n(lead.score, 2) }}</strong><span>SI-SDR · dB</span></div>
          <div><strong>+{{ n(flagship.paired.mean, 3) }}</strong><span>dB vs. {{ teacher.label }}</span></div>
          <small><AnimatedNumber :value="flagship.paired.wins" :progress="fill" :lang="es ? 'es' : 'en'"/> / {{ clips }} {{ es ? 'victorias' : 'wins' }}</small>
          <svg class="matrix" viewBox="0 0 264 66" aria-hidden="true">
            <rect v-for="i in clips" :key="i" :x="(i-1)%44*6" :y="Math.floor((i-1)/44)*6" width="4.5" height="4.5"
              :fill="i <= Math.round(flagship.paired.wins * fill) ? '#e1f49f' : '#645f6d'"/>
          </svg>
        </template>
        <template v-else>
          <h3>{{ es ? 'Cómo leerlo' : 'How to read it' }}</h3>
          <div><strong>↑</strong><span>{{ es ? 'Más fidelidad' : 'Higher fidelity' }}</span></div>
          <div><strong>←</strong><span>{{ es ? 'Menos tiempo' : 'Less CPU time' }}</span></div>
          <small>{{ es ? 'Verde · Tiempo real y alta fidelidad' : 'Green · High score within real time' }}</small>
        </template>
      </aside>
    </div>
    <footer>Xeon · p257 · {{ teacher.label }} = {{ teacher.name }}</footer>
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
aside div span { display: block; font-size: 21px; font-weight: 600; }
small { font: 17px/1.4 var(--mono); color: #f1edf5; }
.matrix { width:100%; }
.vertical .matrix { grid-column:2; grid-row:3; height:51px; }
footer { margin-top: 11px; color: #5b5753; font: 16px var(--mono); }
.vertical h2 { font-size: 43px; }
.vertical .map-body { grid-template-columns: 1fr; margin-top: 12px; gap: 10px; }
.vertical .graphic { padding: 16px 13px 6px; }
.vertical .graphic :deep(.point-name) { font-size: 15px; }
.vertical aside { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; padding: 20px 26px; }
.vertical h3 { grid-column: 1/-1; }
.vertical small { align-self:center; }
.vertical aside:has(.matrix) { padding:12px 24px; gap:5px; }
.vertical aside:has(.matrix) strong { font-size:46px; }
.vertical footer { font-size: 19px; }
</style>
