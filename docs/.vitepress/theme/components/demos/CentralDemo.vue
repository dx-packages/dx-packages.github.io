<script setup>
// Try to break an immutable configuration and read what DX Central says.
import { ref, shallowRef } from 'vue';
import { $Config } from 'dx-central-js';
import { useI18n } from '../../composables/useI18n.js';
import Icon from '../Icon.vue';

const { t } = useI18n({
  en: {
    try: 'Try to change it',
    config: 'The configuration',
    result: 'What happens',
    reset: 'New config',
    empty: 'Press any line. Changes that break immutability throw.',
    ok: 'Added: new keys are allowed, through the function.',
  },
  es: {
    try: 'Intenta cambiarla',
    config: 'La configuración',
    result: 'Qué ocurre',
    reset: 'Nueva configuración',
    empty: 'Pulsa cualquier línea. Los cambios que rompen la inmutabilidad lanzan un error.',
    ok: 'Añadido: las claves nuevas se permiten, llamando a la función.',
  },
});

const results = ref([]);
const snapshot = shallowRef('');
let config;
let count = 0;

const refresh = () => {
  snapshot.value = JSON.stringify(config, null, 2);
};

function reset() {
  config = $Config({ api: { url: 'https://api.acme.dev', timeout: 5000 }, features: ['search'] });
  results.value = [];
  refresh();
}
reset();

const ATTEMPTS = [
  { code: 'config.api.timeout = 1', run: () => (config.api.timeout = 1) },
  { code: 'delete config.api', run: () => delete config.api },
  { code: "config.features.push('admin')", run: () => config.features.push('admin') },
  { code: 'config.api.retries = 3', run: () => (config.api.retries = 3) },
  { code: "config({ api: { url: 'https://evil.example' } })", run: () => config({ api: { url: 'https://evil.example' } }) },
  { code: "config({ locale: 'es-ES' })", run: () => config({ locale: 'es-ES' }) },
];

function attempt(action) {
  try {
    action.run();
    results.value = [{ id: ++count, ok: true, code: action.code, message: t.value.ok }, ...results.value].slice(0, 5);
  } catch (error) {
    results.value = [{ id: ++count, ok: false, code: action.code, message: error.message }, ...results.value].slice(0, 5);
  }
  refresh();
}
</script>

<template>
  <div class="dx-demo dx-central-demo">
    <div class="dx-demo__bar">
      <span class="dx-demo__title">const config = $Config({ api, features })</span>
      <button type="button" class="dx-btn dx-btn--small" @click="reset"><Icon name="reset" /> {{ t.reset }}</button>
    </div>
    <div class="dx-ghost__grid">
      <div>
        <p class="dx-demo__label">{{ t.try }}</p>
        <div class="dx-actions">
          <button v-for="action in ATTEMPTS" :key="action.code" type="button" class="dx-action" @click="attempt(action)">
            <code>{{ action.code }}</code>
          </button>
        </div>
      </div>
      <div>
        <p class="dx-demo__label">{{ t.config }}</p>
        <pre class="dx-tree">{{ snapshot }}</pre>
      </div>
    </div>
    <div class="dx-demo__log">
      <span class="dx-demo__log-title">{{ t.result }}</span>
      <ol aria-live="polite">
        <li v-for="result in results" :key="result.id" :data-state="result.ok ? 'ok' : 'error'">
          <code>{{ result.code }}</code>
          <span class="dx-code">{{ result.ok ? '✓' : '✖' }} {{ result.message }}</span>
        </li>
        <li v-if="!results.length" class="is-empty">{{ t.empty }}</li>
      </ol>
    </div>
  </div>
</template>
