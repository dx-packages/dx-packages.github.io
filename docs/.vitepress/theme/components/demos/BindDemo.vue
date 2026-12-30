<script setup>
// The same screen, wired three ways: real services, logged calls, and test mocks.
import { ref, shallowRef } from 'vue';
import { Bind, Registry, SetRegistry } from 'dx-bind-js';
import { useI18n } from '../../composables/useI18n.js';

const { t } = useI18n({
  en: {
    logging: 'Log every call (lowerMode)',
    mocks: 'Use test mocks (SetRegistry)',
    call: 'screen.demoApi.getUser(7)',
    output: 'Output',
    empty: 'Press the button to call the bound service.',
    returns: 'returns',
  },
  es: {
    logging: 'Registrar cada llamada (lowerMode)',
    mocks: 'Usar mocks de prueba (SetRegistry)',
    call: 'screen.demoApi.getUser(7)',
    output: 'Salida',
    empty: 'Pulsa el botón para llamar al servicio enlazado.',
    returns: 'devuelve',
  },
});

const logging = ref(true);
const mocks = ref(false);
const lines = shallowRef([]);

Registry({ demoApi: { getUser: (id) => ({ id, name: 'Ada', from: 'server' }) } });

function call() {
  const out = [];
  // Swap the whole registry for the mocks, bind, and put the real one back.
  const previous = mocks.value ? SetRegistry({ demoApi: { getUser: (id) => ({ id, name: 'Test user', from: 'mock' }) } }) : null;
  const screen = Bind(
    {},
    {
      namespaces: ['demoApi'],
      lowerMode: (value) =>
        !logging.value || typeof value !== 'function'
          ? value
          : (...args) => {
              out.push(`log: getUser(${args.join(', ')})`);
              return value(...args);
            },
    },
  );
  if (previous) SetRegistry(previous, { raw: true });
  const result = screen.demoApi.getUser(7);
  out.push(`${t.value.returns} ${JSON.stringify(result)}`);
  lines.value = out;
}
</script>

<template>
  <div class="dx-demo dx-bind-demo">
    <div class="dx-demo__bar">
      <span class="dx-demo__title">Bind(screen, { namespaces: ['demoApi'] })</span>
    </div>
    <div class="dx-demo__body">
      <label class="dx-switch"><input v-model="logging" type="checkbox" /><span class="dx-switch__track" />{{ t.logging }}</label>
      <label class="dx-switch"><input v-model="mocks" type="checkbox" /><span class="dx-switch__track" />{{ t.mocks }}</label>
      <button type="button" class="dx-btn dx-btn--small dx-btn--primary" @click="call">{{ t.call }}</button>
    </div>
    <div class="dx-demo__log">
      <span class="dx-demo__log-title">{{ t.output }}</span>
      <ol aria-live="polite">
        <li v-for="(line, index) in lines" :key="index"><code>{{ line }}</code></li>
        <li v-if="!lines.length" class="is-empty">{{ t.empty }}</li>
      </ol>
    </div>
  </div>
</template>
