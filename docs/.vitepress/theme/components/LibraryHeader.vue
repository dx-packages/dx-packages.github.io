<script setup>
import { computed } from 'vue';
import { useI18n } from '../composables/useI18n.js';
import { data } from '../data/libraries.data.mjs';
import { libraryById } from '../lib/libraries.js';
import CopyButton from './CopyButton.vue';
import Icon from './Icon.vue';

const props = defineProps({ lib: { type: String, required: true } });

const { t, locale, link } = useI18n({
  en: { deps: '0 dependencies', size: 'min + gzip', live: 'Try it in the playground', source: 'Source on GitHub', types: 'TypeScript types' },
  es: { deps: '0 dependencias', size: 'min + gzip', live: 'Probar en el playground', source: 'Código en GitHub', types: 'Tipos TypeScript' },
});

const library = computed(() => libraryById(props.lib));
const meta = computed(() => data[library.value.pkg]);
const install = computed(() => `npm install ${library.value.pkg}`);
</script>

<template>
  <div class="dx-lib" :style="{ '--lib': library.color, '--lib-dark': library.colorDark }">
    <div class="dx-lib__intro">
      <span class="dx-card__icon"><Icon :name="library.id" /></span>
      <p>{{ library[locale].tagline }}</p>
    </div>
    <ul class="dx-badges">
      <li>v{{ meta.version }}</li>
      <li>{{ meta.size }} <small>{{ t.size }}</small></li>
      <li>{{ t.deps }}</li>
      <li>ESM</li>
      <li>Node ≥ {{ meta.node }}</li>
      <li>{{ t.types }}</li>
    </ul>
    <div class="dx-install">
      <code><span aria-hidden="true">$ </span>{{ install }}</code>
      <CopyButton :text="install" />
    </div>
    <div class="dx-lib__links">
      <a :href="link(`/playground?example=${library.id}/quick-start`)"><Icon name="play" /> {{ t.live }}</a>
      <a :href="meta.repository" target="_blank" rel="noreferrer">{{ t.source }} <Icon name="external" /></a>
      <a :href="`https://www.npmjs.com/package/${library.pkg}`" target="_blank" rel="noreferrer">npm <Icon name="external" /></a>
    </div>
  </div>
</template>
