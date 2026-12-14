<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, shallowRef, watch } from 'vue';
import { t } from '../i18n';
import { format } from './ui';
import { color, number } from './platforms';
import { axes, layout, positionLabels, type Metric, type Point } from './frontier';

const props = defineProps<{ points: Point[]; metric: Metric; selected: string }>();
const emit = defineEmits<{ select: [name: string] }>();
const root = ref<HTMLDivElement>();
const width = ref(800);
const unit = computed(() => axes[props.metric].unit);
const plot = computed(() => layout(props.points, width.value, props.metric === 'quality' || props.metric === 'narrow'));
const captions = computed(() => plot.value.dots.map(dot => {
  const title = dot.names.join(' / ') + (dot.model.comparisonOnly ? '*' : '');
  return {
    label: plot.value.small ? title : title + '  ' + format(dot.score, 2),
    tip: title + ' · ' + format(dot.cost, 3) + 's · ' + number(dot.score) + ' ' + unit.value,
  };
}));
const positions = shallowRef<ReturnType<typeof positionLabels>>([]);
function placeLabels() {
  if (!root.value) return;
  const widths = Array.from(root.value.querySelectorAll<SVGTextElement>('.point-name'), el => el.getComputedTextLength());
  positions.value = positionLabels(plot.value, widths);
}
watch(captions, placeLabels, { flush: 'post' });
const observer = new ResizeObserver(([entry]) => { width.value = Math.max(260, Math.round(entry.contentRect.width)); });
onMounted(() => {
  observer.observe(root.value!);
  placeLabels();
  void document.fonts.ready.then(placeLabels);
});
onUnmounted(() => observer.disconnect());
</script>

<template>
  <div ref="root" class="frontier-plot">
    <svg :viewBox="'0 0 ' + plot.width + ' ' + (plot.bottom + 63)" aria-hidden="true">
      <rect :x="plot.left" :y="plot.mid" :width="plot.right - plot.left" :height="plot.bottom - plot.mid" fill="#f8f9fa"/>
      <rect :x="plot.left" :y="plot.top" :width="plot.x(1) - plot.left" :height="plot.mid - plot.top" fill="#def9e1"/>
      <text :x="plot.left" y="18" class="axis-title">{{ unit }} ↑</text>
      <g v-for="score in plot.scores" :key="score">
        <line :x1="plot.left - 4" :x2="plot.right" :y1="plot.y(score)" :y2="plot.y(score)" class="mesh"/>
        <text :x="plot.left - 8" :y="plot.y(score) + 4" text-anchor="end">{{ format(score, 2) }}</text>
      </g>
      <g v-for="tick in plot.ticks" :key="tick" :transform="'translate(' + plot.x(tick) + ',0)'">
        <line :y1="tick === 1 ? plot.top : plot.bottom" :y2="plot.bottom + 5" stroke="#acb5b3"/>
        <text :y="plot.bottom + 20" text-anchor="middle">{{ number(tick) }}s</text>
      </g>
      <text :x="plot.width / 2" :y="plot.bottom + 49" text-anchor="middle" class="axis-title">
        {{ t(plot.small ? 'frontier.shortAxis' : 'frontier.longAxis') }}
      </text>
      <polyline :points="plot.line" class="pareto"/>
      <g v-for="(dot, i) in plot.dots" :key="dot.model.name" @pointerenter="emit('select', dot.model.name)" @click="emit('select', dot.model.name)">
        <title>{{ captions[i].tip }}</title>
        <line v-if="positions[i]?.connector" :x1="dot.x" :y1="dot.y" :x2="positions[i].end" :y2="positions[i].ty - 4"
          :stroke="color(dot.model)" stroke-opacity=".55" pointer-events="none"/>
        <circle v-if="dot.efficient" :cx="dot.x" :cy="dot.y" :r="dot.radius + 3" class="frontier-ring"/>
        <circle :cx="dot.x" :cy="dot.y" :r="dot.overlaps ? dot.radius * .65 : dot.radius"
          :fill="color(dot.model)" :data-model="dot.names.join('|')" :class="{ selected: dot.names.includes(selected), overlay: dot.model.comparisonOnly }"/>
        <path v-if="dot.second" :d="`M${dot.x} ${dot.y-dot.radius}a${dot.radius} ${dot.radius} 0 0 1 0 ${2*dot.radius}`"
          :fill="color(dot.second)" pointer-events="none"/>
        <text class="point-name" :x="positions[i]?.tx" :y="positions[i]?.ty">{{ captions[i].label }}</text>
      </g>
    </svg>
  </div>
</template>
