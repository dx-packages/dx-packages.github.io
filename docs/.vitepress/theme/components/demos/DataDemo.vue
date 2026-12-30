<script setup>
// DATAX refuses invalid writes; DATA rewrites them.
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import DATAX, { DATA } from 'dx-data-js';
import { useI18n } from '../../composables/useI18n.js';

const { t } = useI18n({
  en: {
    cart: 'DATAX: an interceptor refuses quantities outside 1–10',
    volume: 'DATA: an interceptor clamps the value to 0–100',
    log: 'Interceptor',
    empty: 'Use the buttons.',
    refused: 'refused',
    accepted: 'accepted',
    typed: 'Type any number',
    stored: 'Stored value',
  },
  es: {
    cart: 'DATAX: un interceptor rechaza cantidades fuera de 1–10',
    volume: 'DATA: un interceptor limita el valor a 0–100',
    log: 'Interceptor',
    empty: 'Usa los botones.',
    refused: 'rechazado',
    accepted: 'aceptado',
    typed: 'Escribe cualquier número',
    stored: 'Valor guardado',
  },
});

const entries = ref([]);
const quantity = shallowRef(1);
const volume = shallowRef(40);
let count = 0;

const note = (ok, text) => {
  entries.value = [{ id: ++count, ok, text }, ...entries.value].slice(0, 4);
};

// DATAX and DATA are shared by the whole page, so they are set up only in the browser
// and released when the demo goes away.
onMounted(() => {
  DATAX.demoCart = { qty: 1 };
  DATAX.on('demoCart', (key, value) => {
    const ok = Number.isInteger(value) && value >= 1 && value <= 10;
    note(ok, `${key} = ${value}`);
    return ok; // false cancels the write
  });
  DATA.demoVolume = 40;
  DATA.on('demoVolume', (value) => Math.min(100, Math.max(0, Number(value) || 0)));
});

onBeforeUnmount(() => {
  DATAX.off('demoCart');
  DATA.off('demoVolume');
});

function change(next) {
  DATAX.demoCart.qty = next;
  quantity.value = DATAX.demoCart.qty;
}

function setVolume(next) {
  DATA.demoVolume = next;
  volume.value = DATA.demoVolume;
}
</script>

<template>
  <div class="dx-demo dx-data-demo">
    <div class="dx-demo__bar">
      <span class="dx-demo__title">DATAX.cart · DATA.volume</span>
    </div>
    <div class="dx-ghost__grid">
      <div>
        <p class="dx-demo__label">{{ t.cart }}</p>
        <div class="dx-stepper">
          <button type="button" class="dx-btn dx-btn--small" aria-label="−1" @click="change(quantity - 1)">−</button>
          <strong>{{ quantity }}</strong>
          <button type="button" class="dx-btn dx-btn--small" aria-label="+1" @click="change(quantity + 1)">+</button>
          <button type="button" class="dx-action" @click="change(50)"><code>cart.qty = 50</code></button>
        </div>
      </div>
      <div>
        <p class="dx-demo__label">{{ t.volume }}</p>
        <label class="dx-field">
          <span>{{ t.typed }}</span>
          <input type="number" :value="volume" @change="setVolume($event.target.valueAsNumber)" />
        </label>
        <div class="dx-meter" role="meter" :aria-valuenow="volume" aria-valuemin="0" aria-valuemax="100" :aria-label="t.stored">
          <span :style="{ width: `${volume}%` }" />
        </div>
        <p class="dx-demo__hint">{{ t.stored }}: <strong>{{ volume }}</strong></p>
      </div>
    </div>
    <div class="dx-demo__log">
      <span class="dx-demo__log-title">{{ t.log }}</span>
      <ol aria-live="polite">
        <li v-for="entry in entries" :key="entry.id" :data-state="entry.ok ? 'ok' : 'error'">
          <code>{{ entry.text }}</code>
          <span class="dx-code">{{ entry.ok ? `✓ ${t.accepted}` : `✖ ${t.refused}` }}</span>
        </li>
        <li v-if="!entries.length" class="is-empty">{{ t.empty }}</li>
      </ol>
    </div>
  </div>
</template>
