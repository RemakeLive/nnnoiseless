<script setup lang="ts">
import { active, type Caption } from './Timeline';
defineProps<{ captions: Caption[]; time: number }>();
</script>

<template>
  <footer><span dir="auto">{{ active(captions, time).text }}</span></footer>
</template>

<style scoped>
footer { text-align: center; display: grid; place-items: center; padding: 0 0 14px; }
span { font-size: 27px; font-weight: 700; padding: 8px 20px; border-radius: 7px; background: #24212a; color: white; text-wrap: balance; }
.vertical span { font-size: 31px; }
</style>
