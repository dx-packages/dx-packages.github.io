<script setup>
// Dark, light or automatic. It replaces VitePress's switch, which has no way to pin the theme
// the system already has, nor to say that it is following it.
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from '../composables/useI18n.js';
import Icon from './Icon.vue';

const { t } = useI18n({
  en: { label: 'Theme', dark: 'Dark theme', light: 'Light theme', auto: 'Automatic theme (same as the system)' },
  es: { label: 'Tema', dark: 'Tema oscuro', light: 'Tema claro', auto: 'Tema automático (el del sistema)' },
});

const ICONS = { dark: 'moon', light: 'sun', auto: 'contrast' };

// Where VitePress keeps the theme; it applies whatever a `storage` event says about it.
const KEY = 'vitepress-theme-appearance';
const mode = ref(null); // Not known until the page is in the browser.

function choose(newValue) {
  const oldValue = localStorage.getItem(KEY);
  localStorage.setItem(KEY, newValue);
  window.dispatchEvent(new StorageEvent('storage', { key: KEY, oldValue, newValue, storageArea: localStorage }));
}

function follow({ key, newValue }) {
  if (key === KEY || key === null) mode.value = newValue || 'auto';
}

onMounted(() => {
  mode.value = localStorage.getItem(KEY) || 'auto';
  window.addEventListener('storage', follow);
});
onBeforeUnmount(() => window.removeEventListener('storage', follow));
</script>

<template>
  <div class="dx-theme" role="group" :aria-label="t.label">
    <button
      v-for="(icon, name) in ICONS"
      :key="name"
      type="button"
      :title="t[name]"
      :aria-label="t[name]"
      :aria-pressed="mode === name"
      @click="choose(name)"
    >
      <Icon :name="icon" />
    </button>
  </div>
</template>
