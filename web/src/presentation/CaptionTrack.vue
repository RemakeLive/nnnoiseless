<script setup lang="ts">
import { active, type Caption } from './Timeline';
const props = defineProps<{ captions: Caption[]; time: number }>();
const highlight = /([0-9]+(?:[.,][0-9]+)?(?: [%％])?|tono9|Inworld|mix90|sala75|RTS|v9|FastEnhancer|tiny|small)/gi;
function fragments() {
  return active(props.captions, props.time).text.split(highlight);
}
</script>

<template>
  <footer><span dir="auto"><template v-for="(part,i) in fragments()" :key="i"><mark v-if="i%2">{{ part }}</mark><template v-else>{{ part }}</template></template></span></footer>
</template>

<style scoped>
mark { color:#e3f59d; background:none; font-weight:800; }
footer { text-align: center; display: grid; place-items: center; padding: 0 0 14px; }
span { font-size: 27px; font-weight: 700; padding: 8px 20px; border-radius: 7px; background: #24212a; color: white; text-wrap: balance; }
.vertical span { font-size: 31px; }
</style>
