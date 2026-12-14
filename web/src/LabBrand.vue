<script setup lang="ts">
import { localizedHref, t } from './i18n';
</script>

<template>
  <a class="lab-brand" :href="localizedHref('./index.html')" :aria-label="t('research.nav.brand')">
    <svg viewBox="0 0 242 42" aria-hidden="true">
      <!-- Three connected n strokes rise and fall like a single audio trace. -->
      <path class="signal" d="M3 25h4q3 0 3-5v-4 14c0-10 3-16 8-16 9 0 3 20 9 20 5 0 2-25 10-25s4 28 10 28 1-23 11-23c7 0 4 16 8 16"/>
      <path d="M87 22a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM94 14v16
        M113 16.4c-3.8-4.2-12.2-3.1-12.2 1.5 0 5.2 13 2.8 13 8.1 0 5-9.6 5.7-13.6 1.5
        M132.8 28c-5.8 5-14.3 1.7-14.3-6 0-10.6 15.4-11.2 15.4-.5h-15
        M140.5 6v24M160.6 28c-5.8 5-14.3 1.7-14.3-6 0-10.6 15.4-11.2 15.4-.5h-15
        M179 16.4c-3.8-4.2-12.2-3.1-12.2 1.5 0 5.2 13 2.8 13 8.1 0 5-9.6 5.7-13.6 1.5
        M197.3 16.4c-3.8-4.2-12.2-3.1-12.2 1.5 0 5.2 13 2.8 13 8.1 0 5-9.6 5.7-13.6 1.5"/>
      <circle cx="94" cy="6.5" r="2.9" fill="currentColor" stroke="none"/>
      <g transform="translate(5 0)">
        <path class="lab" d="M205 14v8h5m3 0 2.7-8h1l2.7 8m-5.2-2.7h4.1M223 22v-8h3.1c3.1 0 3.1 3.9 0 3.9H223h3.6c3.2 0 3.2 4.1 0 4.1Z"/>
        <path class="signal" d="M206 29h22"/>
      </g>
    </svg>
  </a>
</template>

<style scoped>
.lab-brand { display: flex; align-items: center; color: #22211f; height: 42px; width: 215px; }
.lab-brand svg { width: 100%; height: auto; fill: none; stroke: currentColor; stroke-width: 4.9; stroke-linecap: round; stroke-linejoin: round; }
.signal { stroke: #ed4f28; }
.lab { stroke-width: 1.9; stroke-linecap: square; }
@media (max-width: 780px) { .lab-brand { width: 166px; } }
@media (max-width: 380px) { .lab-brand { width: 141px; } }
</style>
