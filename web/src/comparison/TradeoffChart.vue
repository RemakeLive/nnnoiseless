<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatNumber, t } from '../i18n';
import { plotBounds, tradeoffLoupe, tradeoffScale, type Point } from './tradeoff';
import { format } from './ui';

const props = defineProps<{ points: readonly Point[] }>();
const selected = ref(-1);
const visible = computed(() => props.points.filter((point): point is Point & { quality: number } =>
  point.quality !== null && point.rtf > 0));
const plot = computed(() => tradeoffScale(visible.value));
const selectedPoint = computed(() => plot.value.points[selected.value]);
const loupe = computed(() => tradeoffLoupe(plot.value.points, selected.value));
const stackedPoints = computed(() => selectedPoint.value
  ? [...plot.value.points.filter(point => point.index !== selected.value), selectedPoint.value]
  : plot.value.points);
const { width, height, left, right, top, bottom } = plotBounds;
</script>

<template>
  <p v-if="!visible.length" class="empty-chart">{{ t('research.plot.empty') }}</p>
  <div v-else class="tradeoff">
    <svg :viewBox="`0 0 ${width} ${height}`" class="tradeoff-svg" aria-hidden="true">
      <template v-for="tick in plot.xTicks" :key="tick.value">
        <line :x1="tick.x" :y1="top" :x2="tick.x" :y2="bottom" class="plot-grid" />
        <text :x="tick.x" :y="bottom + 17" text-anchor="middle">
          {{ formatNumber(tick.value, { maximumFractionDigits: 4, useGrouping: false }) }}
        </text>
      </template>
      <template v-for="tick in plot.yTicks" :key="tick.value">
        <line :x1="left" :y1="tick.y" :x2="right" :y2="tick.y" :class="tick.value === 0 ? 'plot-zero' : 'plot-grid'" />
        <text :x="left - 9" :y="tick.y + 4" text-anchor="end">{{ format(tick.value, 0) }}</text>
      </template>
      <text :x="(left + right) / 2" :y="height - 5" text-anchor="middle">{{ t('research.plot.speedAxis') }}</text>
      <text :transform="`translate(12,${(top + bottom) / 2}) rotate(-90)`" text-anchor="middle">{{ t('research.plot.qualityAxis') }}</text>
      <g v-if="loupe" class="plot-loupe">
        <line :x1="loupe.origin.x" :y1="loupe.origin.y" :x2="loupe.edgeX" :y2="loupe.centerY" class="loupe-anchor" />
        <rect :x="loupe.centerX - loupe.box.width / 2" :y="loupe.box.top" :width="loupe.box.width" :height="loupe.box.height" class="loupe-frame" />
        <text :x="loupe.centerX" :y="loupe.box.top + 15" text-anchor="middle" class="loupe-label">
          {{ t('research.plot.zoom', { zoom: formatNumber(loupe.zoom) }) }}
        </text>
        <g
          v-for="badge in loupe.badges" :key="badge.i"
          class="tradeoff-dot loupe-dot"
          :transform="`translate(${badge.x},${badge.y})`"
          :data-tone="visible[badge.i].tone ?? 'v9'" :data-selected="selected === badge.i ? '' : undefined"
        >
          <circle r="11" class="dot-ring" /><circle r="8.5" />
          <text y="3.6" text-anchor="middle">{{ badge.i + 1 }}</text>
        </g>
      </g>
      <g
        v-for="point in stackedPoints" :key="point.index"
        class="tradeoff-dot" :transform="`translate(${point.x},${point.y})`" :data-tone="point.tone ?? 'v9'"
        :data-selected="selected === point.index ? '' : undefined"
        @click="selected = point.index"
      >
        <circle r="13" class="dot-ring" /><circle r="8.5" />
        <text y="3.6" text-anchor="middle">{{ point.index + 1 }}</text>
      </g>
    </svg>
    <div>
      <ol class="plot-key" :aria-label="t('research.plot.legend')">
        <li v-for="point in plot.points" :key="point.index">
          <button type="button" class="plot-option" :aria-pressed="selected === point.index" @click="selected = point.index">
            <span class="plot-index" :data-tone="point.tone ?? 'v9'" aria-hidden="true">{{ point.index + 1 }}</span>
            <strong>{{ point.label }}</strong>
            <span class="plot-value">{{ format(point.rtf, 3, ' RTF') }} · {{ format(point.quality, 2, ' dB') }}</span>
          </button>
        </li>
      </ol>
      <p class="plot-readout" aria-live="polite">
        {{ selectedPoint ? selectedPoint.label + ': ' + format(selectedPoint.rtf, 4, ' RTF') + ' · ' +
          format(selectedPoint.quality, 2, ' dB') + ' SI-SDR' : t('research.plot.prompt') }}
      </p>
    </div>
  </div>
</template>
