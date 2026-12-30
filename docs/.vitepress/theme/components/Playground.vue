<script setup>
import { computed, onMounted, ref } from 'vue';
import { useRunner } from '../composables/useRunner.js';
import { useI18n } from '../composables/useI18n.js';
import { PLAYGROUND_EXAMPLES } from '../lib/examples.js';
import { highlight } from '../lib/highlight.js';
import { LIBRARIES, libraryById } from '../lib/libraries.js';
import { SNIPPETS } from '../lib/snippets.js';
import ConsoleOutput from './ConsoleOutput.vue';
import CopyButton from './CopyButton.vue';
import Icon from './Icon.vue';

const { t, locale } = useI18n({
  en: {
    example: 'Example',
    recipes: 'Across libraries',
    run: 'Run',
    reset: 'Reset',
    editor: 'Code editor',
    keys: 'Ctrl/⌘ + Enter runs · Esc then Tab leaves the editor',
    note: 'Only the five DX libraries can be imported. Each run starts from a clean slate.',
    modified: 'edited',
  },
  es: {
    example: 'Ejemplo',
    recipes: 'Entre librerías',
    run: 'Ejecutar',
    reset: 'Restablecer',
    editor: 'Editor de código',
    keys: 'Ctrl/⌘ + Intro ejecuta · Esc y después Tab para salir del editor',
    note: 'Solo se pueden importar las cinco librerías DX. Cada ejecución empieza de cero.',
    modified: 'editado',
  },
});

const DEFAULT = 'object/quick-start';
const selected = ref(DEFAULT);
const code = ref(SNIPPETS[DEFAULT] ?? '');
const highlighted = computed(() => highlight(code.value) + '\n');
const modified = computed(() => code.value !== SNIPPETS[selected.value]);
const backdrop = ref(null);
let escaped = false;

const groups = computed(() => [
  ...LIBRARIES.map((library) => ({ label: library.name, items: PLAYGROUND_EXAMPLES[library.id] })),
  { label: t.value.recipes, items: PLAYGROUND_EXAMPLES.recipes },
]);
const title = (item) => item[locale.value === 'es' ? 2 : 1];
const library = computed(() => libraryById(selected.value.split('/')[0]));

const { logs, status, run, clear } = useRunner();

function load(id) {
  if (!SNIPPETS[id]) return;
  selected.value = id;
  code.value = SNIPPETS[id];
  clear();
}

function choose(id) {
  load(id);
  const url = new URL(location.href);
  url.searchParams.set('example', id);
  history.replaceState(history.state, '', url);
}

function onKeydown(event) {
  if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    run(code.value);
    return;
  }
  if (event.key === 'Escape') {
    escaped = true;
    return;
  }
  if (event.key === 'Tab' && !escaped && !event.shiftKey) {
    event.preventDefault();
    const area = event.target;
    area.setRangeText('  ', area.selectionStart, area.selectionEnd, 'end');
    code.value = area.value;
  }
  escaped = false;
}

function syncScroll(event) {
  backdrop.value.scrollTop = event.target.scrollTop;
  backdrop.value.scrollLeft = event.target.scrollLeft;
}

// Only known examples can be asked for: the code never comes from the address.
onMounted(() => {
  const requested = new URLSearchParams(location.search).get('example');
  if (requested) load(requested);
});
</script>

<template>
  <div class="dx-playground" :style="library ? { '--lib': library.color, '--lib-dark': library.colorDark } : {}">
    <div class="dx-playground__toolbar">
      <label class="dx-playground__picker">
        <span>{{ t.example }}</span>
        <select :value="selected" @change="choose($event.target.value)">
          <optgroup v-for="group in groups" :key="group.label" :label="group.label">
            <option v-for="item in group.items" :key="item[0]" :value="item[0]">{{ title(item) }}</option>
          </optgroup>
        </select>
      </label>
      <span v-if="modified" class="dx-playground__modified">{{ t.modified }}</span>
      <span class="dx-playground__spacer" />
      <CopyButton :text="code" />
      <button type="button" class="dx-btn dx-btn--small" :disabled="!modified" @click="load(selected)">
        <Icon name="reset" /> {{ t.reset }}
      </button>
      <button type="button" class="dx-btn dx-btn--small dx-btn--primary" @click="run(code)">
        <Icon name="play" /> {{ t.run }}
      </button>
    </div>

    <div class="dx-playground__panes">
      <div class="dx-editor">
        <pre ref="backdrop" class="dx-editor__backdrop" aria-hidden="true"><code v-html="highlighted" /></pre>
        <textarea
          v-model="code"
          class="dx-editor__input"
          :aria-label="t.editor"
          spellcheck="false"
          autocapitalize="off"
          autocomplete="off"
          autocorrect="off"
          wrap="off"
          @keydown="onKeydown"
          @scroll="syncScroll"
        />
      </div>
      <ConsoleOutput :logs="logs" :status="status" />
    </div>

    <p class="dx-playground__note">{{ t.note }} <span>{{ t.keys }}</span></p>
  </div>
</template>
