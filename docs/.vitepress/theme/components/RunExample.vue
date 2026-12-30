<script setup>
import { useRunner } from '../composables/useRunner.js';
import { useI18n } from '../composables/useI18n.js';
import { SNIPPETS } from '../lib/snippets.js';
import ConsoleOutput from './ConsoleOutput.vue';
import Icon from './Icon.vue';

const props = defineProps({ id: { type: String, required: true } });

const { t, link } = useI18n({
  en: { run: 'Run', again: 'Run again', edit: 'Edit in playground', hint: 'Runs in your browser with the real library', close: 'Clear' },
  es: { run: 'Ejecutar', again: 'Ejecutar de nuevo', edit: 'Editar en el playground', hint: 'Se ejecuta en tu navegador con la librería real', close: 'Limpiar' },
});

const { logs, status, run, clear } = useRunner();

const start = () => run(SNIPPETS[props.id]);
</script>

<template>
  <div class="dx-run">
    <div class="dx-run__bar">
      <button type="button" class="dx-btn dx-btn--small dx-btn--primary" @click="start">
        <Icon name="play" /> {{ status === 'idle' ? t.run : t.again }}
      </button>
      <span class="dx-run__hint">{{ t.hint }}</span>
      <button v-if="status !== 'idle'" type="button" class="dx-run__link" @click="clear">{{ t.close }}</button>
      <a class="dx-run__link" :href="link(`/playground?example=${id}`)">{{ t.edit }} <Icon name="arrow" /></a>
    </div>
    <ConsoleOutput v-if="status !== 'idle'" :logs="logs" :status="status" />
  </div>
</template>
