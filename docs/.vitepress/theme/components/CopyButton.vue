<script setup>
import { onBeforeUnmount, ref } from 'vue';
import { useI18n } from '../composables/useI18n.js';
import Icon from './Icon.vue';

const props = defineProps({ text: { type: String, required: true } });
const { t } = useI18n({
  en: { copy: 'Copy', copied: 'Copied' },
  es: { copy: 'Copiar', copied: 'Copiado' },
});

const copied = ref(false);
let timer = 0;

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text);
    copied.value = true;
    clearTimeout(timer);
    timer = setTimeout(() => (copied.value = false), 1600);
  } catch {
    // Without clipboard permission the text is still there to select.
  }
}

onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <button type="button" class="dx-copy" :class="{ 'is-copied': copied }" :aria-label="t.copy" @click="copy">
    <Icon :name="copied ? 'check' : 'copy'" />
    <span class="dx-copy__label" aria-live="polite">{{ copied ? t.copied : t.copy }}</span>
  </button>
</template>
