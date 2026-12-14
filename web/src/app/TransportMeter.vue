<script setup lang="ts">
import { computed } from 'vue';
import { useMotion } from '../motion';

const props = defineProps<{ samples?: Float32Array; position: number; rate: number }>();
const { reduced } = useMotion();
// Five trailing 20 ms RMS windows. Keep a static glyph with reduced motion.
const bars = computed(() => {
  if (!props.samples) return [3, 3, 3, 3, 3];
  if (reduced.value) return [5, 10, 16, 9, 5];
  const hop = Math.round(props.rate * .02);
  const end = Math.round(props.position * props.rate);
  const result = [];
  for (let start = end - hop * 5; start < end; start += hop) {
    let sum = 0;
    for (let i = Math.max(0, start); i < Math.min(start + hop, props.samples.length); i++) {
      sum += props.samples[i] ** 2;
    }
    const db = 10 * Math.log10(sum / hop + 1e-10);
    result.push(Math.max(3, Math.min(20, (db + 60) * .4)));
  }
  return result;
});
</script>

<template>
  <span class="transport-levels" aria-hidden="true">
    <i v-for="(height, i) in bars" :key="i" :style="{height: height + 'px'}"></i>
  </span>
</template>
