import { detectIsolator } from '../app/isolator';
import { createApp } from 'vue';
import { i18n } from '../i18n';
import './style.css';

const tour = new URLSearchParams(location.search).get('tour');
const presentation = tour === 'wide' || tour === 'vertical';
if (!presentation) await detectIsolator();
const page = presentation ? await import('../tour/TourPlayer.vue') : await import('./Comparison.vue');
createApp(page.default).use(i18n).mount('#app');
