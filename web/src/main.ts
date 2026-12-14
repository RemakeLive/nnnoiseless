import { createApp } from 'vue';
import { i18n } from './i18n';
import Studio from './Studio.vue';
import './style.css';

createApp(Studio).use(i18n).mount('#app');
