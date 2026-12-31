<script setup>
// The repository of each library: a dropdown in the header, a list that opens in the mobile menu.
import VPFlyout from 'vitepress/dist/client/theme-default/components/VPFlyout.vue';
import VPMenuLink from 'vitepress/dist/client/theme-default/components/VPMenuLink.vue';
import { useI18n } from '../composables/useI18n.js';
import { data } from '../data/libraries.data.mjs';
import { LIBRARIES } from '../lib/libraries.js';

defineProps({ screen: { type: Boolean, default: false } });

const { t } = useI18n({
  en: { label: 'Repositories on GitHub' },
  es: { label: 'Repositorios en GitHub' },
});

const items = LIBRARIES.map(({ pkg }) => ({ text: pkg, link: data[pkg].repository }));
</script>

<template>
  <details v-if="screen" class="dx-github-screen">
    <summary><span class="vpi-github" /> {{ t.label }} <span class="vpi-chevron-down" /></summary>
    <VPMenuLink v-for="item in items" :key="item.link" :item="item" />
  </details>
  <VPFlyout v-else class="dx-github" icon="vpi-github" :label="t.label" :items="items" />
</template>
