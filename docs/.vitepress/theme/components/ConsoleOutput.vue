<script setup>
import { nextTick, ref, watch } from 'vue';
import { useI18n } from '../composables/useI18n.js';

const props = defineProps({
  logs: { type: Array, required: true },
  status: { type: String, required: true },
});

const { t } = useI18n({
  en: { title: 'Console', running: 'Running…', empty: 'No output.', idle: 'Press Run to see the output.' },
  es: { title: 'Consola', running: 'Ejecutando…', empty: 'Sin salida.', idle: 'Pulsa Ejecutar para ver la salida.' },
});

const box = ref(null);

watch(
  () => props.logs.length,
  async () => {
    await nextTick();
    if (box.value) box.value.scrollTop = box.value.scrollHeight;
  },
);
</script>

<template>
  <div class="dx-console">
    <div class="dx-console__head">
      <span>{{ t.title }}</span>
      <span v-if="status === 'running'" class="dx-console__running">{{ t.running }}</span>
    </div>
    <ol ref="box" class="dx-console__lines" aria-live="polite">
      <li v-for="(line, index) in logs" :key="index" :class="`is-${line.level}`">{{ line.text }}</li>
      <li v-if="!logs.length" class="is-empty">
        {{ status === 'idle' ? t.idle : status === 'running' ? '…' : t.empty }}
      </li>
    </ol>
  </div>
</template>
