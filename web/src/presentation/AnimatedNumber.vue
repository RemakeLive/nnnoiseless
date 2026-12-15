<script setup lang="ts">
defineProps<{ value: number; progress: number; lang: string; decimals?: number }>();
</script>

<template>
  <span>{{ (value * progress).toLocaleString(lang, { minimumFractionDigits: decimals ?? 0, maximumFractionDigits: decimals ?? 0 }) }}</span>
</template>
