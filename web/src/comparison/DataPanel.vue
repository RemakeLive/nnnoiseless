<script setup lang="ts">
import { ref, useId } from 'vue';

defineProps<{ label: string }>();
const id = useId();
const open = ref(false);
</script>

<template>
  <div class="data-panel">
    <button type="button" class="table-toggle" :aria-expanded="open" :aria-controls="id" @click="open = !open">
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <rect x="2" y="3" width="16" height="14" rx="2"/><path d="M2 8h16M2 12.5h16M8 8v9"/>
      </svg>
      {{ label }}
      <svg class="arrow" viewBox="0 0 20 20" aria-hidden="true"><path d="m5 8 5 5 5-5"/></svg>
    </button>
    <div :id="id" v-show="open"><slot /></div>
  </div>
</template>

<style scoped>
.data-panel { min-width: 0; border-top: 1px solid var(--line); }
.table-toggle {
  display: flex; align-items: center; width: 100%; min-height: 46px; text-align: left;
  padding: .6rem 0; gap: .55rem; cursor: pointer; border: 0; color: inherit;
  background: transparent; font: inherit; font-size: .85rem; font-weight: 800;
}
.table-toggle:hover { color: var(--accent-dark); }
.table-toggle svg { width: 18px; flex: none; stroke: currentColor; stroke-width: 1.6; fill: none; }
.arrow { margin-left: auto; }
[aria-expanded=true] .arrow { transform: rotate(180deg); }
</style>
