<script setup lang="ts">
import { ref, watch, onMounted } from 'vue';
import { clamp } from '../reveal';
const props = defineProps<{ samples: Float32Array; rgb: number[] }>();
const canvas = ref<HTMLCanvasElement>();

// 512-sample Hann windows, 0–12 kHz at 48 kHz. All takes use the same
// -90..-24 dBFS colour scale. Compute only when the clip changes.
function draw() {
  const { width, height } = canvas.value!;
  const ctx = canvas.value!.getContext('2d')!;
  const image = ctx.createImageData(width, height);
  const n = 512;
  const re = new Float32Array(n), im = new Float32Array(n);
  const hann = re.map((_, i) => .5 - .5 * Math.cos(i * 2 * Math.PI / n));
  const cos = re.map((_, i) => Math.cos(-2 * Math.PI * i / n));
  const sin = re.map((_, i) => Math.sin(-2 * Math.PI * i / n));
  for (let x = 0; x < width; x++) {
    const start = Math.floor(x * props.samples.length / width) - n / 2;
    im.fill(0);
    for (let i = 0, j = 0; i < n; i++) {
      re[j] = (props.samples[start + i] ?? 0) * hann[i];
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
    }
    for (let step = 1; step < n; step *= 2) {
      for (let i = 0; i < n; i += 2 * step) {
        for (let a = i; a < i + step; a++) {
          const b = a + step, k = (a - i) * n / (2 * step);
          const r = cos[k] * re[b] - sin[k] * im[b];
          const v = cos[k] * im[b] + sin[k] * re[b];
          re[b] = re[a] - r; im[b] = im[a] - v;
          re[a] += r; im[a] += v;
        }
      }
    }
    for (let y = 0; y < height; y++) {
      const db = 10 * Math.log10((re[y] ** 2 + im[y] ** 2) / (n / 4) ** 2 + 1e-12);
      const p = 4 * ((height - 1 - y) * width + x);
      image.data.set(props.rgb, p);
      image.data[p + 3] = 255 * clamp((db + 90) / 66) ** 1.45;
    }
  }
  ctx.putImageData(image, 0, 0);
}
onMounted(draw);
watch(() => props.samples, draw);
</script>

<template><canvas ref="canvas" class="spectrum" width="512" height="128" aria-hidden="true"/></template>
