<script setup lang="ts">
defineProps<{ progress: number }>();
</script>

<template>
  <div class="transition" :style="{ opacity: .5 + .5 * progress, transform: 'translateY(' + 26 * (1-progress) + 'px)' }">
    <slot/>
  </div>
</template>

<style scoped>
.transition { min-height: 0; display: grid; align-items: center; }
</style>
