<script setup lang="ts">
import { computed } from 'vue';
import Waveform from '../app/Waveform.vue';
import { easeOut } from '../reveal';

const props = defineProps<{ es: boolean; seconds: number;
  clips: Record<string, Float32Array>; reduced: boolean }>();
const mic = computed(() => props.seconds >= 2.55);
const movement = computed(() => easeOut((props.seconds - 1.65) / .9));
</script>

<template>
  <section class="demo">
    <h2>{{ es ? 'Prueba tu voz' : 'Try your voice' }}</h2>
    <div class="desk">
      <div class="options">
        <div class="input" :class="{ selected: !mic }">{{ seconds < .8 ? (es ? 'Modelo' : 'Model') : 'FastEnhancer · tono9' }} <b>⌄</b></div>
        <div class="input mic" :class="{ selected: mic }">
          <svg viewBox="0 0 24 24" width="30" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 1 0 14 0M12 17v5m-5 0h10"/>
          </svg>
          {{ es ? 'Micrófono' : 'Microphone' }}
        </div>
        <svg v-if="!reduced" class="cursor" viewBox="0 0 34 40"
          :style="{left: (94 - 11*easeOut(seconds/.8) - 38*movement)+'%', top: (21 + 57*movement)+'%'}">
          <path d="M2 2L30 20L18 22L12 35Z" fill="#24212a" stroke="white" stroke-width="2"/>
        </svg>
      </div>
      <div class="preview">
        <p>{{ es ? 'Ejemplo local' : 'Local example' }} · 48 kHz</p>
        <Waveform :samples="clips[mic ? 'tono9' : 'original']" :track="!mic ? 'before' : 'after'"/>
      </div>
    </div>
    <p>{{ es ? 'En tu equipo · Sin subir audio' : 'On your device · No uploads' }}</p>
  </section>
</template>

<style scoped>
h2 { font-size: 61px; line-height: 1.08; letter-spacing: -.06em; }
.desk { display: grid; grid-template-columns: 420px 1fr; align-items: center; padding: 32px; margin: 28px 0;
  gap: 32px; background: #fffdf6; border: 1px solid #b8b4a7; border-radius: 18px; }
.options { position: relative; display: grid; gap: 22px; }
.input { padding: 16px 24px; border: 1px solid #aaa79d; border-radius: 10px; font-size: 26px; display: flex; align-items: center; gap: 12px; }
b { margin-left: auto; }
.selected { background: #e1f49f; }
.mic.selected { background: #ff7753; }
.preview { background: #24212a; border-radius: 12px; padding: 25px; color: #eee; }
.preview p,p { font: bold 21px var(--mono); }
canvas { display: block; width: 100%; height: 155px; margin-top: 16px; }
.cursor { position: absolute; width: 44px; }
.vertical .desk { grid-template-columns: 1fr; }
.vertical h2 { font-size: 54px; }
</style>
