<script setup lang="ts">
defineProps<{ x: number; y: number; zoom: number }>();
</script>

<template>
  <div class="window">
    <div :style="{transformOrigin: x*100+'% '+y*100+'%', transform: 'scale('+zoom+')'}"><slot/></div>
  </div>
</template>

<style scoped>
.window { overflow: hidden; background: white; border: 1px solid #d0cbbf; border-radius: 14px; padding: 11px; }
</style>
