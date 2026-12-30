<script setup>
// A real DX Save form against a pretend server. On the home page it types by itself
// until someone clicks a field.
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { PersistenceForm, PersistenceFormSetFn, PersistenceSetLogger } from 'dx-save-js';
import { useI18n } from '../../composables/useI18n.js';
import Icon from '../Icon.vue';

const props = defineProps({ autoplay: Boolean });

const { t } = useI18n({
  en: {
    name: 'Name',
    role: 'Role',
    status: { saved: 'Saved', editing: 'Waiting for a pause…', saving: 'Saving…', failed: 'Failed, rolled back' },
    failing: 'Server is down',
    hint: 'Switch it on and type: the change is rolled back.',
    log: 'Requests',
    empty: 'No requests yet. Type something.',
    rolledBack: 'rolled back',
    pause: 'Pause the demo',
    play: 'Play the demo',
  },
  es: {
    name: 'Nombre',
    role: 'Puesto',
    status: { saved: 'Guardado', editing: 'Esperando una pausa…', saving: 'Guardando…', failed: 'Falló y se revirtió' },
    failing: 'Servidor caído',
    hint: 'Actívalo y escribe: el cambio se revierte.',
    log: 'Peticiones',
    empty: 'Aún no hay peticiones. Escribe algo.',
    rolledBack: 'revertido',
    pause: 'Pausar la demo',
    play: 'Reproducir la demo',
  },
});

const DELAY = 900;
const LATENCY = 500;

const values = reactive({ name: 'Ada Lovelace', role: 'Mathematician' });
const requests = ref([]);
const serverDown = ref(false);
const status = ref('saved');
const tick = ref(0);
const playing = ref(false);
let nextId = 0;
let session = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

PersistenceSetLogger(null);
PersistenceFormSetFn((onChange) => {
  const proxy = new Proxy(values, {
    set(target, property, value) {
      onChange(property, value, proxy, proxy); // tell the engine first…
      target[property] = value; // …then apply
      return true;
    },
  });
  return proxy;
});

let staged = {};
const api = {
  set(property, value) {
    staged[property] = value;
  },
  async save() {
    const request = reactive({ id: ++nextId, body: { ...staged }, state: 'pending' });
    requests.value = [request, ...requests.value].slice(0, 3);
    status.value = 'saving';
    await sleep(LATENCY);
    if (serverDown.value) {
      request.state = 'error';
      throw new Error('HTTP 500');
    }
    request.state = 'ok';
    staged = {};
  },
  revert() {
    staged = {};
  },
};

const form = PersistenceForm(
  { target: api },
  {
    preMutation: () => {
      status.value = 'editing';
      tick.value++;
    },
    updated: () => {
      if (status.value === 'saving') status.value = 'saved';
    },
    notUpdated: () => {
      status.value = 'failed';
    },
  },
  DELAY,
);

function edit(field, value) {
  form[field] = value;
}

// ── Autoplay ─────────────────────────────────────────────────────────────────
const STEPS = [
  { field: 'name', text: 'Ada King', down: false },
  { field: 'role', text: 'First programmer', down: false },
  { field: 'name', text: 'Countess of Lovelace', down: true },
  { field: 'role', text: 'Mathematician', down: false },
];

async function play() {
  const current = ++session;
  const alive = () => current === session;
  playing.value = true;
  for (let step = 0; alive(); step = (step + 1) % STEPS.length) {
    const { field, text, down } = STEPS[step];
    await sleep(1100);
    if (!alive()) return;
    serverDown.value = down;
    await sleep(down ? 900 : 200);
    for (let length = 1; length <= text.length && alive(); length++) {
      form[field] = text.slice(0, length);
      await sleep(65);
    }
    await sleep(DELAY + LATENCY + 1400);
  }
}

function pause() {
  session++;
  playing.value = false;
  serverDown.value = false;
}

onMounted(() => {
  if (props.autoplay && !matchMedia('(prefers-reduced-motion: reduce)').matches) play();
});
onBeforeUnmount(() => session++);
</script>

<template>
  <div class="dx-demo dx-autosave">
    <div class="dx-demo__bar">
      <span class="dx-demo__title">profile.form</span>
      <span class="dx-status" :data-status="status" role="status">{{ t.status[status] }}</span>
      <button
        v-if="autoplay"
        type="button"
        class="dx-demo__icon-btn"
        :aria-label="playing ? t.pause : t.play"
        :title="playing ? t.pause : t.play"
        @click="playing ? pause() : play()"
      >
        <Icon :name="playing ? 'pause' : 'play'" />
      </button>
    </div>

    <div class="dx-demo__body">
      <label class="dx-field">
        <span>{{ t.name }}</span>
        <input :value="values.name" autocomplete="off" @focus="playing && pause()" @input="edit('name', $event.target.value)" />
      </label>
      <label class="dx-field">
        <span>{{ t.role }}</span>
        <input :value="values.role" autocomplete="off" @focus="playing && pause()" @input="edit('role', $event.target.value)" />
      </label>
      <div class="dx-debounce" :class="{ 'is-active': status === 'editing' }">
        <span :key="tick" :style="{ animationDuration: `${DELAY}ms` }" />
      </div>
      <label class="dx-switch">
        <input v-model="serverDown" type="checkbox" @change="playing && pause()" />
        <span class="dx-switch__track" />
        {{ t.failing }}
      </label>
      <p v-if="!autoplay" class="dx-demo__hint">{{ t.hint }}</p>
    </div>

    <div class="dx-demo__log">
      <span class="dx-demo__log-title">{{ t.log }}</span>
      <ol>
        <li v-for="request in requests" :key="request.id" :data-state="request.state">
          <span class="dx-method">PATCH</span>
          <code>{{ JSON.stringify(request.body) }}</code>
          <span class="dx-code">{{
            request.state === 'ok' ? '200' : request.state === 'error' ? `500 · ${t.rolledBack}` : '…'
          }}</span>
        </li>
        <li v-if="!requests.length" class="is-empty">{{ t.empty }}</li>
      </ol>
    </div>
  </div>
</template>
