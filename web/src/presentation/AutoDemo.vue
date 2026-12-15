<script setup lang="ts">
import { computed } from 'vue';
import SceneIcon from '../app/SceneIcon.vue';
import Waveform from '../app/Waveform.vue';
import { easeOut } from '../reveal';
import type { Scene } from '../app/scenes';

const props = defineProps<{ es: boolean; seconds: number; scenes: readonly Scene[];
  clips: Record<string, Float32Array>; noise: boolean; reduced: boolean }>();
const selected = computed(() => props.noise ? Math.min(Math.floor(props.seconds), props.scenes.length - 1) : 0);
const mic = computed(() => props.seconds >= 2.55);
const movement = computed(() => easeOut((props.seconds - 1.65) / .9));
</script>

<template>
  <section class="demo">
    <h2>{{ noise ? (es ? 'Cuatro ambientes' : 'Four backgrounds') : (es ? 'Prueba tu voz' : 'Try your voice') }}</h2>
    <div class="desk">
      <div class="options">
        <div v-if="noise" class="icons">
          <span v-for="(scene, i) in scenes" :key="scene" :class="{ selected: i === selected }">
            <SceneIcon :scene="scene"/></span>
        </div>
        <template v-else>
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
        </template>
      </div>
      <div class="preview">
        <p>{{ noise ? (es ? 'Ambiente grabado' : 'Field recording') : (es ? 'Ejemplo local' : 'Local example') }} · 48 kHz</p>
        <Waveform :samples="clips[noise ? scenes[selected] : mic ? 'tono9' : 'original']" :track="noise || !mic ? 'before' : 'after'"/>
      </div>
    </div>
    <p v-if="!noise">{{ es ? 'En tu equipo · Sin subir audio' : 'On your device · No uploads' }}</p>
  </section>
</template>

<style scoped>
h2 { font-size: 61px; line-height: 1.08; letter-spacing: -.06em; }
.desk { display: grid; grid-template-columns: 420px 1fr; align-items: center; padding: 32px; margin: 28px 0;
  gap: 32px; background: #fffdf6; border: 1px solid #b8b4a7; border-radius: 18px; }
.options { position: relative; display: grid; gap: 22px; }
.input,.icons span { padding: 16px 24px; border: 1px solid #aaa79d; border-radius: 10px; font-size: 26px; display: flex; align-items: center; gap: 12px; }
b { margin-left: auto; }
.selected { background: #e1f49f; }
.mic.selected { background: #ff7753; }
.icons { display: grid; grid-template-columns: repeat(2,1fr); gap: 14px; --detail: #f46b48; }
.icons svg { height: 74px; margin: auto; }
.preview { background: #24212a; border-radius: 12px; padding: 25px; color: #eee; }
.preview p,p { font: bold 21px var(--mono); }
canvas { display: block; width: 100%; height: 155px; margin-top: 16px; }
.cursor { position: absolute; width: 44px; }
.vertical .desk { grid-template-columns: 1fr; }
.vertical h2 { font-size: 54px; }
</style>
