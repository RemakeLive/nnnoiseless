<script setup lang="ts">
import { locale, setLanguage, t } from './i18n';

function change(event: Event) {
  setLanguage((event.target as HTMLSelectElement).value);
}
</script>

<template>
  <select id="ui-language" :aria-label="t('language')" :value="locale" @change="change">
    <option value="en" lang="en">English</option>
    <option value="es" lang="es">Español</option>
  </select>
</template>
