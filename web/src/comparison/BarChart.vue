<script setup lang="ts">
import { computed } from 'vue';
import { formatNumber } from '../i18n';
import { barScale, percent, type ChartRow } from './chart';

const props = defineProps<{
  rows: readonly ChartRow[];
  label: string;
  minimumScale: number;
  unit: string;
  showBudget?: boolean;
}>();
const scale = computed(() => barScale(props.rows, props.minimumScale));
</script>

<template>
  <div class="chart-frame">
    <ul class="chart" :aria-label="label">
      <li v-for="(row, index) in rows" :key="index" class="chart-row">
        <span class="row-label">{{ row.label }}</span>
        <span class="track" aria-hidden="true" :style="{ '--zero': scale.at(0), '--mid': scale.at(scale.ticks[1]) }">
          <span v-if="showBudget && scale.max > 1" class="budget-line" :style="{ left: scale.at(1) }"></span>
          <span
            v-if="row.value !== null"
            class="bar"
            :data-tone="row.tone ?? 'v9'"
            :data-sign="row.value < 0 ? 'negative' : 'positive'"
            :style="{ '--start': scale.at(Math.min(0, row.value)), '--distance': percent(Math.abs(row.value) / scale.span) }"
          ></span>
        </span>
        <span class="row-value">{{ row.display }}</span>
      </li>
    </ul>
    <div class="chart-axis" aria-hidden="true">
      <span></span>
      <div class="axis-labels">
        <span v-for="(tick, index) in scale.ticks" :key="index" :data-at="index" :style="{ left: scale.at(tick) }">
          {{ formatNumber(tick, { maximumFractionDigits: 4 }) }}
        </span>
      </div>
      <span class="axis-unit">{{ unit }}</span>
    </div>
  </div>
</template>
