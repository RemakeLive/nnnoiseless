<script setup lang="ts">
import { computed, ref, watchPostEffect } from 'vue';
import { rate } from '../app/synthetic';
import { filteredMix, opening, demo } from '../tour/transition';

const props = defineProps<{ samples: Float32Array; model: string; position: number; total: number;
  seconds: number; reduced: boolean; es: boolean; vertical: boolean }>();
const timing = computed(() => props.position ? demo : opening);
const enabled = computed(() => props.seconds >= timing.value.center);
const mix = computed(() => props.reduced ? Number(enabled.value) : filteredMix(props.seconds, timing.value));
const scope = ref<HTMLCanvasElement>();
const width = computed(() => props.vertical ? 602 : 1166);
const height = computed(() => props.vertical ? 294 : 206);
const pad = (n: number) => String(n).padStart(2, '0');

// One envelope of the actual mix. Move a short window past the playhead
// without restarting the waveform when the filter engages.
const rms = computed(() => {
  const wave = props.samples;
  const hop = rate / 200;
  return Float32Array.from({ length: Math.floor(wave.length / hop) }, (_, n) => {
    let energy = 0;
    for (let i = n * hop; i < (n + 1) * hop; i++) energy += wave[i] ** 2;
    return Math.sqrt(energy / hop);
  });
});

watchPostEffect(() => {
  const ctx = scope.value?.getContext('2d');
  if (!ctx) return;
  const w = width.value, h = height.value;
  const values = rms.value;
  const bars = Math.floor(w / 6);
  const center = props.reduced ? values.length / 2 : props.seconds * 200;
  const span = props.reduced ? values.length : 240;
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  for (let i = 0; i < bars; i++) {
    const f = (i + .5) / bars;
    const at = center + (f - .5) * span;
    const j = Math.floor(at);
    const amp = (values[j] ?? 0) * (1 - at + j) + (values[j + 1] ?? 0) * (at - j);
    const a = Math.min(h * .48, .5 + h * Math.pow(amp, .77) * 1.45);
    ctx.globalAlpha = (.2 + .8 * Math.sin(Math.PI * f) ** .65) * (f > .5 && !props.reduced ? .48 : 1);
    const blend = filteredMix(at / 200, timing.value);
    ctx.strokeStyle = `rgb(${255 - 25 * blend}, ${136 + 110 * blend}, ${102 + 62 * blend})`;
    ctx.beginPath();
    ctx.moveTo(w * f, h / 2 - a);
    ctx.lineTo(w * f, h / 2 + a);
    ctx.stroke();
  }
  if (!props.reduced) {
    ctx.globalAlpha = .9;
    ctx.fillStyle = '#fff9ee';
    ctx.fillRect(w / 2 - 1, 0, 2, h);
  }
});
</script>

<template>
  <section :data-enabled="enabled" :style="{ '--mix': mix }">
    <div class="meta">
      <span>{{ es ? 'VENTILADOR' : 'FAN' }} · +6 dB SNR</span>
      <span v-if="position">{{ pad(position) }} / {{ pad(total) }}</span>
      <span v-else>{{ model }} · 48 kHz</span>
    </div>
    <h2 :class="{ opening: !position }">{{ position ? model : es ? 'Filtro de voz' : 'Voice filter' }}</h2>
    <canvas ref="scope" :width="2 * width" :height="2 * height" aria-hidden="true"/>
    <div class="switch">
      <span :class="{ active: !enabled }">Original</span>
      <i></i>
      <span :class="{ active: enabled }">{{ es ? 'Filtrado' : 'Filtered' }}</span>
    </div>
  </section>
</template>

<style scoped>
section {
  position:relative; isolation:isolate; color:#fff9ee;
  --accent:color-mix(in srgb, #e6f6a4 calc(var(--mix) * 100%), #ff8866);
}
section::before {
  content:''; position:absolute; inset:-14% 0; z-index:-1; opacity:.115;
  background:radial-gradient(ellipse closest-side, var(--accent), transparent);
}
.meta,.switch { display:flex; align-items:center; }
.meta { justify-content:space-between; font:700 21px/1.4 var(--mono); letter-spacing:.055em; }
h2 { text-align:center; font:800 86px/1.15 Manrope,sans-serif; letter-spacing:-.06em; margin:0; }
canvas { display:block; width:100%; margin:26px 0 38px; }
.switch { justify-content:center; gap:20px; font-size:25px; color:#aaa6b0; }
.switch span { width:155px; }
.switch span:first-child { text-align:right; }
.active { color:var(--accent); }
i { display:block; width:90px; padding:6px; border-radius:30px; background:var(--accent); }
i::after { content:''; display:block; background:#18171d; height:36px; width:36px; border-radius:100%; transform:translateX(calc(42px * var(--mix))); }
.vertical h2 { margin:55px 0; font-size:99px; }
.vertical canvas { margin:46px 0 78px; }
.vertical .switch { font-size:31px; }
.vertical h2.opening { font-size:55px; }
</style>
