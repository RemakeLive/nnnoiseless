<script setup lang="ts">
import { languages, locale, setLanguage, t } from './i18n';

function change(event: Event) {
  setLanguage((event.target as HTMLSelectElement).value);
}
</script>

<template>
  <select id="ui-language" :aria-label="t('language')" :value="locale" @change="change">
    <option v-for="(item, code) in languages" :key="code" :value="code" :lang="code">{{ item.name }}</option>
  </select>
</template>
