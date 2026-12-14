<script setup lang="ts">
import type { Scene } from './scenes';
defineProps<{ scene: Scene }>();
</script>

<template>
  <svg viewBox="0 0 54 40" class="scene-icon" aria-hidden="true">
    <template v-if="scene === 'fan'">
      <path d="M24 29 22 35h10l-2-6M17 36h20" />
      <circle cx="27" cy="17" r="14.5"/>
      <g class="blades">
        <path v-for="angle in [0,120,240]" :key="angle" :transform="'rotate('+angle+' 27 17)'"
          d="M26 16C22 11 24 4 30 6S37 14 28 17Z" class="paint"/>
        <circle cx="27" cy="17" r="2" fill="currentColor"/>
      </g>
    </template>
    <template v-else-if="scene === 'typing'">
      <path d="M21 10V7c0-6 12 1 12-5M4 30v2a2 2 0 0 0 2 2h42a2 2 0 0 0 2-2v-2"/>
      <rect x="4" y="10" width="46" height="21" rx="3"/>
      <g class="keys">
        <path d="M9 15h2m4 0h2m4 0h2m4 0h2m4 0h2m4 0h5M9 20h5m4 0h2m4 0h2m4 0h2m4 0h2m4 0h2M9 25h4m27 0h5"/>
        <rect class="paint" x="17" y="24" width="19" height="3" rx="1"/>
      </g>
    </template>
    <template v-else-if="scene === 'rain'">
      <path d="M17 22a7 7 0 0 1-1-14 10 10 0 0 1 18 1 6 6 0 0 1 7 2 6 6 0 0 1-1 11Z"/>
      <g class="drops">
        <path d="m17 26-3 6m10-6-5 10m12-10-3 6m10-6-5 10"/>
      </g>
    </template>
    <template v-else-if="scene === 'traffic'">
      <path d="M2 20h7M5 25h5M2 30h11"/>
      <g class="car">
        <path d="M15 28H12v-7l5-2 5-8h13l7 8 8 2v7h-4m-8 0H24M17 19h25M30 12v7M46 23h3"/>
        <circle class="paint" cx="20" cy="28" r="4"/><circle class="paint" cx="42" cy="28" r="4"/>
      </g>
    </template>
    <g v-else class="silence">
      <path d="M4 21h8c5 0 5-12 10-12s5 23 10 23 5-11 10-11h8"/>
      <path class="drops" d="M39 5v9m-4.5-4.5h9M47 13v4m-2-2h4"/>
    </g>
  </svg>
</template>

<style scoped>
.scene-icon { width: 3.25rem; height: 2.55rem; stroke: currentColor; stroke-width: 1.75; stroke-linejoin: round; stroke-linecap: round; fill: none; }
.paint { fill: var(--detail); }
.drops { stroke: var(--detail); stroke-width: 2.5; }
.blades { transform-origin: 27px 17px; }
@keyframes spin { to { transform: rotate(360deg); } }
@keyframes fall { from { transform: translateY(-3px); opacity: .3; } to { transform: translateY(3px); opacity: 1; } }
@keyframes type { 40% { transform: translateY(2px); } }
@keyframes drive { 45% { transform: translateX(3px); } }
@media (prefers-reduced-motion: no-preference) {
  :global(html[data-motion=full] #scenes button:is(:hover,[aria-pressed=true]) .blades) { animation: spin .85s cubic-bezier(.2,.6,.32,1); }
  :global(html[data-motion=full] #scenes button:is(:hover,[aria-pressed=true]) .keys) { animation: type .26s 3; }
  :global(html[data-motion=full] #scenes button:is(:hover,[aria-pressed=true]) .drops) { animation: fall .36s 2 alternate; }
  :global(html[data-motion=full] #scenes button:is(:hover,[aria-pressed=true]) .car) { animation: drive .5s ease-in-out; }
}
</style>
