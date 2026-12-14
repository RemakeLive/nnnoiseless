<script setup lang="ts">
import { t } from '../i18n';

defineProps<{
  headers: readonly string[];
  rows: readonly (readonly string[])[];
  label: string;
}>();
</script>

<template>
  <div class="scroll" tabindex="0" role="region" :aria-label="t('research.table.scrollable', { label })">
    <table :aria-label="label">
      <thead>
        <tr><th v-for="(header, index) in headers" :key="index" scope="col">{{ header }}</th></tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in rows" :key="index">
          <th scope="row">{{ row[0] }}</th>
          <td v-for="(value, cell) in row.slice(1)" :key="cell">{{ value }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
