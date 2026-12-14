<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { Track } from './playback';
import { drawWave } from './waveform';

const props = defineProps<{
  samples: Float32Array | null;
  track: Exclude<Track, 'noise'>;
}>();
const emit = defineEmits<{ seek: [fraction: number] }>();
const canvas = ref<HTMLCanvasElement>();
let observer: ResizeObserver | undefined;

function redraw() {
  const element = canvas.value;
  if (!element) return;
  if (props.samples) drawWave(element, props.samples, props.track);
  else element.getContext('2d')?.clearRect(0, 0, element.width, element.height);
}

function seek(event: MouseEvent) {
  const element = event.currentTarget as HTMLCanvasElement;
  if (element.clientWidth) emit('seek', event.offsetX / element.clientWidth);
}

watch(() => props.samples, redraw, { flush: 'post' });
onMounted(() => {
  if (!canvas.value) return;
  observer = new ResizeObserver(redraw);
  observer.observe(canvas.value);
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <canvas ref="canvas" role="img" @click="seek"></canvas>
</template>
