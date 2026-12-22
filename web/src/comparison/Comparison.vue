<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import { locale, localizedHref, t } from '../i18n';
import { repositoryUrl } from '../projectLinks';
import SectionNav from '../SectionNav.vue';
import { useSections } from '../sections';
import MotionButton from '../MotionButton.vue';
import { useMotion } from '../motion';
import LanguagePicker from '../LanguagePicker.vue';
import LabBrand from '../LabBrand.vue';
import Frontier from './Frontier.vue';
import LocalBench from './LocalBench.vue';
import PublishedEvidence from './PublishedEvidence.vue';
import local from './xeon.json';
import { presets } from '../app/models';
import published from './published.json';
import { count, httpsSource, localModelName } from './ui';
import type { createMotion } from './motion';

const chapters = computed(() => [
  { id: 'frontier', label: t('frontier.label') },
  { id: 'explorer', label: t('research.bench.title') },
  { id: 'published', label: t('research.published.title') },
  { id: 'methodology', label: t('research.method.title') },
]);
const { active, progress } = useSections(['main', 'frontier', 'audition', 'measurements', 'explorer', 'published', 'methodology']);

const summary = [
  { key: 'engines', value: presets.length, description: 'FastEnhancer · 48 kHz' },
  { key: 'runtimes', value: 2, description: 'Xeon 8259CL · Rust + WebAssembly' },
  { key: 'recordings', value: published.validation.clips, description: 'VoiceBank–DEMAND p257' },
];
const { cpu, cpuAffinity, inputUrl, licenseUrl, license } = local.provenance;
const sampleSource = httpsSource(inputUrl);
const licenseSource = httpsSource(licenseUrl);
const overBudget = local.models.filter(model =>
  model.hopP99Ms != null && model.hopP99Ms > model.hopSamples / local.sampleRate * 1000);
const method = computed(() => [
  {
    key: 'comparability',
    description: t('research.method.comparability.description'),
  },
  {
    key: 'latency',
    description: overBudget.length ? t('research.method.latency.overBudget', {
      models: new Intl.ListFormat(locale.value).format(overBudget.map(localModelName)),
    }) : t('research.method.latency.noGuarantee'),
  },
  {
    key: 'scope',
    description: t('research.method.scope.description', {
      cpu, affinity: t('research.method.scope.affinity', cpuAffinity.length),
    }),
  },
]);
const preview = import.meta.env.BASE_URL + 'preview/';
const main = ref<HTMLElement>();
const scope = ref<HTMLElement>();
const { reduced } = useMotion();
let motion: ReturnType<typeof createMotion> | undefined;
let observer: IntersectionObserver | undefined;
let mounted = false;

watchEffect(() => {
  document.title = t('research.meta.title');
  document.querySelector('meta[name="description"]')?.setAttribute('content', t('research.meta.description'));
});

function draw(plot: HTMLElement): void {
  observer?.unobserve(plot);
  motion?.cancel(plot);
  motion?.draw(plot);
}

async function startMotion(): Promise<void> {
  if (reduced.value || motion) return;
  const { createMotion } = await import('./motion');
  if (!mounted || reduced.value || motion) return;
  motion = createMotion(reduced);
  if (scope.value) motion.intro(scope.value);
  const charts = main.value?.querySelectorAll<HTMLElement>('.local-chart, .evidence-card, .dimension, .section-intro, .limits');
  if (!charts) return;
  if (typeof IntersectionObserver !== 'function') {
    charts.forEach(draw);
    return;
  }
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting) draw(entry.target as HTMLElement);
    }
  }, { threshold: 0.15 });
  charts.forEach(chart => observer?.observe(chart));
}

function loadMotion() {
  void startMotion().catch(() => { /* The complete static experience still works. */ });
}

watch(reduced, value => {
  if (value) {
    observer?.disconnect();
    motion?.dispose();
    motion = undefined;
  } else loadMotion();
}, { flush: 'sync' });

onMounted(() => {
  mounted = true;
  loadMotion();
});
onBeforeUnmount(() => {
  mounted = false;
  observer?.disconnect();
  motion?.dispose();
});
</script>

<template>
  <a class="skip" href="#main">{{ t('research.nav.skip') }}</a>
  <header class="page-wrap masthead">
    <LabBrand />
    <nav class="flex flex-wrap items-center gap-2 sm:gap-5" :aria-label="t('research.nav.label')">
      <a class="quiet-link" href="#frontier">{{ t('research.nav.research') }}</a>
      <a class="nav-link" :href="localizedHref('./index.html?engine=large')"><span>{{ t('research.nav.demo') }}</span> <span aria-hidden="true">↗</span></a>
      <MotionButton />
      <LanguagePicker />
    </nav>
  </header>

  <main id="main" ref="main" class="page-wrap" tabindex="-1">
    <section class="hero grid items-stretch lg:grid-cols-[1.08fr_0.92fr]" aria-labelledby="title">
      <div class="hero-copy">
        <p class="kicker flex items-center gap-2">
          <span class="signal-square" aria-hidden="true"></span> <span>{{ t('research.hero.kicker') }}</span> <span class="kicker-slash">/</span> 48 kHz
        </p>
        <h1 id="title"><span>{{ t('research.hero.first') }}</span><br /><span>{{ t('research.hero.second') }}</span></h1>
        <p class="hero-deck">{{ t('research.hero.description') }}</p>
        <div class="hero-actions flex flex-wrap items-center gap-x-5 gap-y-3">
          <a class="primary-action" href="#frontier"><span>{{ t('research.hero.explore') }}</span> <span aria-hidden="true">↓</span></a>
          <a class="tour-link" :href="localizedHref('./comparison.html?tour=wide')" :hreflang="locale === 'es' ? 'es' : 'en'">
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9"/><path d="M8 5.8v8.4l6-4.2z"/></svg>
            {{ t('research.hero.tour') }} <small>EN · ES · CC</small>
          </a>
          <a class="text-link" href="#methodology"><span>{{ t('research.hero.how') }}</span> <span aria-hidden="true">↘</span></a>
        </div>
      </div>
      <figure ref="scope" class="scope" aria-labelledby="scope-caption">
        <div class="scope-top flex items-center justify-between gap-2">
          <span class="flex items-center gap-2"><span class="scope-led"></span> <span>{{ t('research.preview.title') }}</span></span>
          <span class="scope-stamp">large · 48 kHz</span>
        </div>
        <div class="scope-screen">
          <div class="trace-band">
            <div class="trace-label"><span>A</span> {{ t('research.preview.original') }}</div>
            <img :src="preview + 'before.png'" :alt="t('research.preview.before')" />
          </div>
          <div class="trace-band">
            <div class="trace-label"><span>B</span> <span>{{ t('research.preview.denoised') }}</span></div>
            <img :src="preview + 'after.png'" :alt="t('research.preview.after')" />
          </div>
          <span class="scope-sweep" aria-hidden="true"></span>
        </div>
        <figcaption id="scope-caption" class="scope-caption">
          <span>{{ t('research.preview.caption') }}</span>
          <a :href="localizedHref('./index.html?voice=demo&amp;engine=large')" :aria-label="t('research.preview.openDemo')">
            <span>{{ t('research.preview.listen') }}</span> <span aria-hidden="true">↗</span>
          </a>
        </figcaption>
      </figure>
    </section>

    <section id="summary" class="sample-strip grid grid-cols-3" :aria-label="t('research.summary.label')">
      <article v-for="entry in summary" :key="entry.key" class="sample-cell">
        <strong>{{ count(entry.value) }}</strong>
        <h2>{{ t('research.summary.' + entry.key) }}</h2>
        <p>{{ entry.description }}</p>
      </article>
    </section>

    <SectionNav :items="chapters" :active="['audition', 'measurements'].includes(active) ? 'frontier' : active"
      :progress="progress" :label="t('research.nav.research')" :top-label="t('research.nav.top')"/>
    <Frontier />
    <LocalBench @draw="draw" />
    <PublishedEvidence />

    <section id="methodology" class="section-shell" aria-labelledby="method-title">
      <div class="section-intro">
        <div>
          <p class="kicker"><span class="section-number">04</span> {{ t('research.method.kicker') }}</p>
          <h2 id="method-title">{{ t('research.method.title') }}</h2>
        </div>
        <p class="section-deck">{{ t('research.method.description') }}</p>
      </div>
      <ul id="limits" class="limits">
        <li v-for="entry in method" :key="entry.key">
          <h3>{{ t('research.method.' + entry.key + '.title') }}</h3>
          <p>{{ entry.description }}</p>
        </li>
        <li class="source-cell">
          <h3>{{ t('research.method.sources.title') }}</h3>
          <a class="text-link" :href="sampleSource">{{ t('research.method.sources.sample') }}</a>
          <a class="text-link" :href="licenseSource">{{ t('research.method.sources.license') }}</a>
          <p>{{ license }}</p>
        </li>
      </ul>
    </section>
  </main>
  <footer class="page-wrap footer flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
    <span class="footer-brand">nnnoiseless <span>/</span> <span>{{ t('research.footer.brand') }}</span></span>
    <div class="flex flex-wrap items-center gap-x-5 gap-y-3">
      <a :href="localizedHref('./index.html?engine=large')">{{ t('research.footer.tryLarge') }}</a>
      <a href="https://huggingface.co/melser/fastenhancer-students-onnx"><span>{{ t('research.footer.models') }}</span> <span aria-hidden="true">↗</span></a>
      <a :href="repositoryUrl">GitHub <span aria-hidden="true">↗</span></a>
    </div>
  </footer>
</template>
