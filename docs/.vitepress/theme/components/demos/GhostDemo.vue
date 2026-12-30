<script setup>
// Live DX Object: click an operation and watch the object grow and the events fire.
import { ref, shallowRef } from 'vue';
import { DXObject, isGhost, toRaw } from 'dx-object-js';
import { format } from '../../lib/format.js';
import { useI18n } from '../../composables/useI18n.js';
import Icon from '../Icon.vue';

const { t } = useI18n({
  en: {
    pick: 'Run a line',
    tree: 'The object',
    events: 'Callbacks',
    reset: 'Start over',
    custom: 'Or write any path',
    path: 'Path, e.g. lines.0.qty',
    value: 'Value',
    set: 'Set',
    empty: 'Nothing yet. Every change will show up here.',
    reads: 'read only, nothing is created',
  },
  es: {
    pick: 'Ejecuta una línea',
    tree: 'El objeto',
    events: 'Callbacks',
    reset: 'Empezar de cero',
    custom: 'O escribe cualquier ruta',
    path: 'Ruta, p. ej. lines.0.qty',
    value: 'Valor',
    set: 'Asignar',
    empty: 'Nada todavía. Cada cambio aparecerá aquí.',
    reads: 'solo lee, no crea nada',
  },
});

const events = ref([]);
const tree = shallowRef('{}');
const path = ref('lines.0.qty');
const value = ref('2');
let data;
let count = 0;

const log = (type, text) => {
  events.value = [{ id: ++count, type, text }, ...events.value].slice(0, 8);
};
const refresh = () => {
  tree.value = JSON.stringify(toRaw(data), null, 2);
};

function reset() {
  data = DXObject(
    {},
    {
      onMutation: (keys, payload) => log('mutation', `onMutation  ${keys.join('.')} → ${format(payload)}`),
      onError: (message) => log('error', `onError  ${message}`),
    },
  );
  events.value = [];
  refresh();
}
reset();

const ACTIONS = [
  { code: "data.user.name = 'Ada'", run: () => (data.user.name = 'Ada') },
  { code: "data.user.address.city = 'London'", run: () => (data.user.address.city = 'London') },
  { code: "data.cart.items.push({ sku: 'A1' })", run: () => data.cart.items.push({ sku: 'A1' }) },
  { code: 'data.stats.visits[0].count = 1', run: () => (data.stats.visits[0].count = 1) },
  { code: 'delete data.user.address', run: () => delete data.user.address },
  { code: 'isGhost(data.iban)', read: true, run: () => log('read', `→ ${isGhost(data.iban)}`) },
  { code: "data['__proto__'] = { admin: true }", run: () => (data['__proto__'] = { admin: true }) },
];

function execute(action) {
  try {
    action.run();
  } catch (error) {
    log('error', `${error.name}: ${error.message}`);
  }
  refresh();
}

function assign() {
  const keys = path.value.split('.').filter(Boolean);
  if (!keys.length) return;
  let parsed = value.value;
  try {
    parsed = JSON.parse(value.value);
  } catch {
    // Not JSON: keep it as text.
  }
  execute({
    run: () => {
      let node = data;
      for (const key of keys.slice(0, -1)) node = node[key];
      node[keys.at(-1)] = parsed;
    },
  });
}
</script>

<template>
  <div class="dx-demo dx-ghost">
    <div class="dx-demo__bar">
      <span class="dx-demo__title">const data = DXObject({}, { onMutation, onError })</span>
      <button type="button" class="dx-btn dx-btn--small" @click="reset"><Icon name="reset" /> {{ t.reset }}</button>
    </div>
    <div class="dx-ghost__grid">
      <div>
        <p class="dx-demo__label">{{ t.pick }}</p>
        <div class="dx-actions">
          <button v-for="action in ACTIONS" :key="action.code" type="button" class="dx-action" @click="execute(action)">
            <code>{{ action.code }}</code>
            <small v-if="action.read">{{ t.reads }}</small>
          </button>
        </div>
        <form class="dx-path" @submit.prevent="assign">
          <p class="dx-demo__label">{{ t.custom }}</p>
          <input v-model="path" :placeholder="t.path" :aria-label="t.path" spellcheck="false" />
          <span>=</span>
          <input v-model="value" :placeholder="t.value" :aria-label="t.value" spellcheck="false" />
          <button type="submit" class="dx-btn dx-btn--small dx-btn--primary">{{ t.set }}</button>
        </form>
      </div>
      <div>
        <p class="dx-demo__label">{{ t.tree }}</p>
        <pre class="dx-tree">{{ tree }}</pre>
        <p class="dx-demo__label">{{ t.events }}</p>
        <ol class="dx-events" aria-live="polite">
          <li v-for="event in events" :key="event.id" :class="`is-${event.type}`">{{ event.text }}</li>
          <li v-if="!events.length" class="is-empty">{{ t.empty }}</li>
        </ol>
      </div>
    </div>
  </div>
</template>
