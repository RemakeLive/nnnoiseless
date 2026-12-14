<script setup lang="ts">
import { computed } from 'vue';
import { languages, locale, setLanguage, t } from './i18n';
import Picker from './Picker.vue';

const options = computed(() => {
  const names = new Intl.DisplayNames(locale.value, { type: 'language' });
  return Object.entries(languages).map(([code, item]) => {
    const translated = names.of(code);
    return {
      value: code, label: item.name, lang: code, badge: code,
      detail: translated !== item.name ? translated : undefined,
    };
  });
});
</script>

<template>
  <Picker class="language-picker" id="ui-language" :label="t('language')" :model-value="locale"
    :options="options" @update:model-value="setLanguage">
    <template #icon>
      <svg viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8"/><ellipse cx="10" cy="10" rx="3.6" ry="8"/><path d="M2 10h16"/>
      </svg>
    </template>
  </Picker>
</template>

<style scoped>
.language-picker :deep(.picker-trigger .meta) { display: none; }
.language-picker :deep(.picker-trigger) { font-size: 13px; }
@media (max-width: 780px) {
  .language-picker :deep(.picker-trigger) { padding: 0 8px; gap: 5px; }
  .language-picker :deep(.picker-trigger .meta) { display: block; text-transform: uppercase; }
  .language-picker :deep(.picker-trigger .picker-value) { position: absolute; width: 1px; height: 1px; clip-path: inset(50%); }
  .language-picker :deep(.chevron) { display: none; }
}
</style>
