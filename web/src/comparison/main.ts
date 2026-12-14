import { createApp } from 'vue';
import { i18n } from '../i18n';
import Comparison from './Comparison.vue';
import './style.css';

createApp(Comparison).use(i18n).mount('#app');
