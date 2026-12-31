<script setup>
import { useData } from 'vitepress';
import DefaultTheme from 'vitepress/theme-without-fonts';
import { computed } from 'vue';
import { useI18n } from './composables/useI18n.js';
import { data } from './data/libraries.data.mjs';
import { libraryById } from './lib/libraries.js';
import BrandMark from './components/BrandMark.vue';
import GitHubMenu from './components/GitHubMenu.vue';
import Icon from './components/Icon.vue';

const { Layout: BaseLayout } = DefaultTheme;
const { page } = useData();
const { link } = useI18n();

// Which library section is being read, for its accent color and the sidebar header.
const library = computed(() => {
  const match = page.value.relativePath.match(/^(?:es\/)?(object|save|data|central|bind)\//);
  return match ? libraryById(match[1]) : null;
});
</script>

<template>
  <div :class="library && `dx-section-${library.id}`">
    <BaseLayout>
      <template #nav-bar-title-before>
        <BrandMark />
      </template>
      <template #nav-screen-content-after>
        <GitHubMenu screen />
      </template>
      <template #sidebar-nav-before>
        <a v-if="library" class="dx-sidebar-lib" :href="link(`/${library.id}/`)">
          <Icon :name="library.id" />
          {{ library.name }}
          <small>v{{ data[library.pkg].version }}</small>
        </a>
      </template>
    </BaseLayout>
  </div>
</template>
