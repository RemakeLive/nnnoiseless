<script setup lang="ts">
import { useMotion } from './motion';
import { t } from './i18n';

const { reduced, system, toggle } = useMotion();
</script>

<template>
  <button class="motion-control" type="button" :disabled="system" :aria-pressed="reduced"
    :aria-label="t('studio.mixer.motion')" :title="t(system ? 'studio.mixer.system' : 'studio.mixer.motion')" @click="toggle">
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 8h5M1 12h4m-3 4h5M12 5a7 7 0 1 1-2 12M9 8l2-2M8 13v-2"/>
      <path v-if="reduced" d="M4 21 21 3"/>
      <path v-else d="m14 9 4 3-4 3z"/>
    </svg>
  </button>
</template>

<style scoped>
.motion-control { display: grid; place-items: center; width: 2.6rem; height: 2.6rem; padding: 0; background: transparent; color: inherit; border: 1px solid #b8b6aa; border-radius: 6px; cursor: pointer; }
.motion-control svg { width: 1.3rem; height: 1.3rem; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; fill: none; }
.motion-control[aria-pressed=true] { background: var(--ink); color: white; }
.motion-control:disabled { opacity: .8; cursor: default; }
</style>
