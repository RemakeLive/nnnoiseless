<script setup lang="ts">
defineProps<{
  items: { id: string; label: string }[];
  active: string;
  progress: number;
  label: string;
  topLabel: string;
}>();
</script>

<template>
  <nav class="chapter-nav" :aria-label="label">
    <a v-for="(item, index) in items" :key="item.id" :href="'#' + item.id"
      :aria-current="item.id === active ? 'location' : undefined" :title="item.label">
      <b>{{ String(index + 1).padStart(2, '0') }}</b>
      <span>{{ item.label }}</span>
    </a>
    <a href="#main" class="up" :aria-label="topLabel"><span aria-hidden="true">↑</span></a>
    <i aria-hidden="true" :style="{ transform: 'scaleX(' + progress + ')' }"/>
  </nav>
</template>

<style scoped>
.chapter-nav {
  display: flex; align-items: center; position: sticky; top: 0; z-index: 3; gap: clamp(.25rem, 1vw, 1rem);
  padding-block: .42rem; background: var(--paper); border-bottom: 1px solid var(--line);
}
a { display: flex; align-items: center; gap: .5rem; padding: .4rem .55rem; min-height: 34px;
  color: var(--muted); font-size: .8rem; font-weight: 750; border-radius: 5px; text-decoration: none; }
a:hover { background: #e8e5dc; }
a[aria-current] { color: var(--ink); background: var(--acid); }
b { font: 700 .74rem var(--mono); }
.up { margin-left: auto; font-size: 1rem; }
i { position: absolute; inset: auto 0 -1px; height: 2px; background: #f3613e; transform-origin: left; }
@media (max-width: 940px) {
  a:not([aria-current], .up) span { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
  a { min-width: 0; padding-inline: .4rem; }
  span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  b, .up { flex: none; }
}
@media (max-height: 440px) { .chapter-nav { position: relative; } }
</style>
