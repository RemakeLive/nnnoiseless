<script setup lang="ts">
import Waveform from '../app/Waveform.vue';
import SceneIcon from '../app/SceneIcon.vue';
import type { Film } from './soundtrack';

defineProps<{ film: Film; denoised: boolean; fraction: number; reduced: boolean }>();
const tracks = ['before', 'after'] as const;
</script>

<template>
  <div class="listening">
    <div class="test-title">
      <h2>{{ denoised ? 'With RNNoise' : 'Original audio' }}</h2>
      <span><SceneIcon scene="fan" /> Fan · +6 dB SNR</span>
    </div>
    <div class="scope-pair">
      <div v-for="track in tracks" :key="track" class="take" :class="[track, { live: (track === 'after') === denoised }]">
        <div class="track-name">
          <b>{{ track === 'before' ? 'A' : 'B' }}</b>
          {{ track === 'before' ? 'Original' : 'Denoised' }}
          <small v-if="(track === 'after') === denoised">▶ PLAYING</small>
        </div>
        <div class="trace">
          <Waveform :samples="film[track]" :track="track" :aria-label="track + ' waveform'"/>
          <template v-if="(track === 'after') === denoised && !reduced">
            <div class="pending" :style="{ left: fraction * 100 + '%' }"/>
            <i :style="{ left: fraction * 100 + '%' }"/>
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.listening { width: 100%; }
.test-title, .test-title span, .track-name { display: flex; align-items: center; gap: 14px; }
.test-title { justify-content: space-between; margin-bottom: 25px; }
h2 { font-size: 67px; letter-spacing: -.065em; line-height: 1.08; }
.test-title span { font: bold 21px var(--mono); --detail: #f77954; }
.test-title svg { width: 50px; height: 46px; }
.scope-pair { background: #211f27; padding: 5px 34px; border-radius: 18px; }
.take { color: var(--wave-before); opacity: .54; padding-block: 18px; }
.take.after { border-top: 1px solid #554e5e; color: var(--wave-after); }
.live { opacity: 1; }
.track-name { font-size: 23px; font-weight: 800; }
b { border: 1.6px solid; font: bold 19px var(--mono); padding: 3px 8px; border-radius: 4px; }
small { margin-left: auto; font: bold 17px var(--mono); letter-spacing: .05em; }
.trace { position: relative; margin-top: 10px; background: repeating-linear-gradient(90deg,#ffffff14 0 1px, transparent 1px 4%); }
canvas { display: block; width: 100%; height: 94px; }
.pending, i { position: absolute; inset: 0 0 0 auto; background: #211f2780; }
i { width: 3px; background: #fff; box-shadow: 0 0 12px #fffa; }
.vertical .test-title { flex-direction: column; align-items: start; margin-bottom: 42px; }
.vertical .test-title span { font-size: 25px; }
.vertical .take { padding-block: 37px; }
.vertical canvas { height: 159px; }
.vertical .track-name { font-size: 29px; }
</style>
