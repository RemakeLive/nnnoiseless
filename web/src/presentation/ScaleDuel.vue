<script setup lang="ts">
import { easeOut } from '../reveal';

defineProps<{ seconds: number; es: boolean; models: { name: string; mb: number }[] }>();
</script>

<template>
  <section>
    <h2>{{ es ? '¿Puede ganar el más pequeño?' : 'Can the smaller model win?' }}</h2>
    <div class="duel">
      <div v-for="(m,i) in models" :key="m.name" class="side">
        <header>{{ m.name }} <strong :style="{opacity:easeOut((seconds-i*.7)/.48)}">{{ m.mb }} MB</strong></header>
        <div class="tiles">
          <i v-for="j in m.mb" :key="j" :style="{opacity:easeOut((seconds-i*.7-j*.005)/.36)}"/>
        </div>
      </div>
    </div>
    <p>■ = 1 MB · {{ es ? 'Tamaño publicado de cada modelo' : 'Published model sizes' }}</p>
  </section>
</template>

<style scoped>
h2 { font-size: 68px; letter-spacing: -.06em; line-height: 1.07; text-wrap: balance; }
.duel { display:grid; grid-template-columns: 1fr 1fr; gap: 14px; margin: 26px 0 16px; }
.side { background: #23212a; color:#e4f59b; padding: 22px 28px 28px; border-radius:18px; }
.side + .side { color:#ff8b66; }
header { display:flex; align-items:center; justify-content:space-between; font-size: 32px; }
strong { font-size: 58px; letter-spacing:-.055em; }
.tiles { display:grid; grid-template-columns: repeat(24, 1fr); gap:4px; margin-top:16px; }
i { aspect-ratio:1; background:currentColor; border-radius:2px; }
p { font: 20px var(--mono); }
.vertical h2 { font-size:63px; }
.vertical .duel { grid-template-columns: 1fr; }
.vertical .tiles { min-height: 174px; grid-template-columns:repeat(26,1fr); align-content:start; }
</style>
