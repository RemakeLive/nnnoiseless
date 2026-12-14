import { detectIsolator } from './app/isolator';
import { createApp } from 'vue';
import { i18n } from './i18n';
import Studio from './Studio.vue';
import './style.css';

await detectIsolator();
createApp(Studio).use(i18n).mount('#app');
