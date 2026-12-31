<script setup>
import { computed, ref } from 'vue';
import { useI18n } from '../composables/useI18n.js';
import { data as meta } from '../data/libraries.data.mjs';
import { highlight } from '../lib/highlight.js';
import { LIBRARIES, libraryById } from '../lib/libraries.js';
import AutosaveDemo from './demos/AutosaveDemo.vue';
import Icon from './Icon.vue';

const CARD_CODE = {
  object: "const form = DXObject({});\nform.user.address.city = 'Madrid';",
  save: "const form = PersistenceForm({ target });\nform.title = 'Saved for you';",
  data: "DATAX.user = { age: 30 };\nDATAX.on('user', validate);",
  central: "$Settings({ apiUrl: '/api' });\n$Settings.apiUrl = '/x'; // throws",
  bind: "Registry({ service: { auth } });\nBind(this); // this.service.auth",
};

// [library, page, code]
const TASKS = [
  ['save', 'save/getting-started', "const form = PersistenceForm({ target: record });\nform.title = input.value; // debounced and saved"],
  ['object', 'object/auto-vivification', "const report = DXObject({});\nreport.spain.january.orders.push(order);"],
  ['save', 'save/rollback', "form.price = -1;\n// the save fails → the field goes back to its old value"],
  ['data', 'data/datax', "DATAX.on('cart', (key, value) => value >= 0); // false = refused\nDATAX.cart.qty = -1;"],
  ['central', 'central/registry', "$Register({ theme: { color: 'blue' } });\n$Register({ theme: { color: 'red' } }); // ignored"],
  ['bind', 'bind/recipes', "const previous = SetRegistry({ service: { api: fakeApi } });\nconst screen = Bind(new CheckoutScreen());\nSetRegistry(previous, { raw: true });"],
  ['object', 'object/observing', "const state = DXObject(data, {\n  onMutation: (path, value) => audit(path.join('.'), value),\n});"],
  ['central', 'central/settings', "$Settings({ api: { url: '/v1' } });\n$Settings.api.url = '/hack'; // Error: Cannot reassign \"url\""],
];

const { t, locale, link } = useI18n({
  en: {
    eyebrow: 'Open-source JavaScript packages',
    title: 'Small libraries.',
    titleAccent: 'Great developer experience.',
    lead: 'Focused JavaScript libraries for what every app ends up needing: nested data, auto-save, reactive state, configuration and dependency injection. Zero dependencies, ESM and typed.',
    start: 'Get started',
    playground: 'Open the playground',
    demoNote: 'Live: this is DX Save running against a pretend server. Click a field to take over.',
    libraries: 'The libraries',
    librariesLead: 'Each one does a single job, works alone and fits next to the others.',
    docs: 'Read the docs',
    together: 'Better together',
    togetherText: 'A task screen that uses the libraries together: fixed config, injected services, shared state, auto-save and a history of changes.',
    togetherLink: 'Follow the tutorial',
    chooser: 'What do you need to do?',
    chooserLead: 'Pick the closest one.',
    use: 'Use',
    seeHow: 'See how',
    tasks: [
      'Save a form automatically while the user types',
      'Write deeply nested data without checking every level',
      'Undo a change when the server rejects it',
      'Block invalid values in shared state',
      'Let plugins add settings without overriding yours',
      'Swap real services for mocks in tests',
      'Know every change made to an object',
      'Keep the configuration from being changed at runtime',
    ],
    principles: 'Made to be easy to trust',
    items: [
      ['feather', 'Zero dependencies', 'Nothing else comes into your bundle, and there is no supply chain to audit.'],
      ['types', 'Typed ESM', 'Plain `import`, TypeScript declarations included, tree-shakeable.'],
      ['shield', 'Safe by default', 'Prototype pollution is blocked where outside data gets in: DX Object, DX Central and DX Bind.'],
      ['plug', 'Any framework', 'Vanilla JS, Vue, React, Angular or Node: you decide where they go.'],
      ['bolt', 'Clear failures', 'Errors name the property that failed; failed saves roll back on screen.'],
      ['test', 'Tested', 'Every library ships with its own test suite, and each example with a Run button is checked against its printed output.'],
    ],
  },
  es: {
    eyebrow: 'Paquetes JavaScript de código abierto',
    title: 'Librerías pequeñas.',
    titleAccent: 'Gran experiencia de desarrollo.',
    lead: 'Librerías JavaScript enfocadas en lo que toda aplicación acaba necesitando: datos anidados, autoguardado, estado reactivo, configuración e inyección de dependencias. Sin dependencias, en ESM y con tipos.',
    start: 'Empezar',
    playground: 'Abrir el playground',
    demoNote: 'En vivo: es DX Save contra un servidor de mentira. Haz clic en un campo para tomar el control.',
    libraries: 'Las librerías',
    librariesLead: 'Cada una hace una sola cosa, funciona sola y encaja con las demás.',
    docs: 'Ver la documentación',
    together: 'Mejor juntas',
    togetherText: 'Una pantalla de tareas que usa las librerías juntas: configuración fija, servicios inyectados, estado compartido, autoguardado e historial de cambios.',
    togetherLink: 'Seguir el tutorial',
    chooser: '¿Qué necesitas hacer?',
    chooserLead: 'Elige lo más parecido.',
    use: 'Usa',
    seeHow: 'Ver cómo',
    tasks: [
      'Guardar un formulario automáticamente mientras el usuario escribe',
      'Escribir datos muy anidados sin comprobar cada nivel',
      'Deshacer un cambio cuando el servidor lo rechaza',
      'Bloquear valores inválidos en el estado compartido',
      'Dejar que los plugins añadan ajustes sin pisar los tuyos',
      'Cambiar los servicios reales por mocks en las pruebas',
      'Enterarte de cada cambio que se hace en un objeto',
      'Impedir que la configuración cambie en tiempo de ejecución',
    ],
    principles: 'Hechas para que confíes en ellas',
    items: [
      ['feather', 'Sin dependencias', 'No entra nada más en tu bundle, ni hay cadena de suministro que auditar.'],
      ['types', 'ESM con tipos', '`import` normal, declaraciones TypeScript incluidas y aptas para tree-shaking.'],
      ['shield', 'Seguras por defecto', 'La contaminación de prototipos se bloquea por donde entran los datos: DX Object, DX Central y DX Bind.'],
      ['plug', 'Cualquier framework', 'JS puro, Vue, React, Angular o Node: tú decides dónde van.'],
      ['bolt', 'Fallos claros', 'Los errores nombran la propiedad que falló; lo que no se guarda se revierte en pantalla.'],
      ['test', 'Probadas', 'Cada librería trae su propia suite de pruebas, y cada ejemplo con botón «Ejecutar» se comprueba contra la salida que muestra.'],
    ],
  },
});

const task = ref(0);
const current = computed(() => {
  const [id, page, code] = TASKS[task.value];
  return { library: libraryById(id), page, code };
});

// Markdown-style `code` in the short principle texts.
const withCode = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/`([^`]+)`/g, '<code>$1</code>');
</script>

<template>
  <div class="dx-home">
    <section class="dx-hero">
      <div class="dx-hero__copy">
        <p class="dx-eyebrow">{{ t.eyebrow }}</p>
        <h1>
          {{ t.title }}<br />
          <span>{{ t.titleAccent }}</span>
        </h1>
        <p class="dx-hero__lead">{{ t.lead }}</p>
        <div class="dx-hero__actions">
          <a class="dx-btn dx-btn--primary" :href="link('/guide/introduction')">{{ t.start }} <Icon name="arrow" /></a>
          <a class="dx-btn" :href="link('/playground')"><Icon name="play" /> {{ t.playground }}</a>
        </div>
        <ul class="dx-hero__chips">
          <li v-for="library in LIBRARIES" :key="library.id" :style="{ '--lib': library.color, '--lib-dark': library.colorDark }">
            <a :href="link(`/${library.id}/`)">{{ library.pkg }}</a>
          </li>
        </ul>
      </div>
      <div class="dx-hero__demo">
        <AutosaveDemo autoplay />
        <p>{{ t.demoNote }}</p>
      </div>
    </section>

    <section class="dx-section">
      <h2>{{ t.libraries }}</h2>
      <p class="dx-section__lead">{{ t.librariesLead }}</p>
      <div class="dx-cards">
        <a
          v-for="library in LIBRARIES"
          :key="library.id"
          class="dx-card"
          :style="{ '--lib': library.color, '--lib-dark': library.colorDark }"
          :href="link(`/${library.id}/`)"
        >
          <span class="dx-card__icon"><Icon :name="library.id" /></span>
          <span class="dx-card__meta">v{{ meta[library.pkg].version }} · {{ meta[library.pkg].size }}</span>
          <h3>{{ library.name }}</h3>
          <p>{{ library[locale].tagline }}</p>
          <pre><code v-html="highlight(CARD_CODE[library.id])" /></pre>
          <span class="dx-card__more">{{ t.docs }} <Icon name="arrow" /></span>
        </a>
        <a class="dx-card dx-card--together" :href="link('/guide/full-app')">
          <span class="dx-card__icons">
            <span v-for="library in LIBRARIES" :key="library.id" :style="{ '--lib': library.color, '--lib-dark': library.colorDark }">
              <Icon :name="library.id" />
            </span>
          </span>
          <h3>{{ t.together }}</h3>
          <p>{{ t.togetherText }}</p>
          <span class="dx-card__more">{{ t.togetherLink }} <Icon name="arrow" /></span>
        </a>
      </div>
    </section>

    <section class="dx-section">
      <h2>{{ t.chooser }}</h2>
      <p class="dx-section__lead">{{ t.chooserLead }}</p>
      <div class="dx-chooser">
        <ul class="dx-chooser__tasks">
          <li v-for="(label, index) in t.tasks" :key="index">
            <button type="button" :class="{ 'is-active': task === index }" :aria-pressed="task === index" @click="task = index">
              {{ label }}
            </button>
          </li>
        </ul>
        <div
          class="dx-chooser__answer"
          :style="{ '--lib': current.library.color, '--lib-dark': current.library.colorDark }"
          aria-live="polite"
        >
          <p class="dx-chooser__use">
            {{ t.use }} <span class="dx-card__icon"><Icon :name="current.library.id" /></span>
            <strong>{{ current.library.name }}</strong>
          </p>
          <pre><code v-html="highlight(current.code)" /></pre>
          <a class="dx-btn dx-btn--small" :href="link(`/${current.page}`)">{{ t.seeHow }} <Icon name="arrow" /></a>
        </div>
      </div>
    </section>

    <section class="dx-section">
      <h2>{{ t.principles }}</h2>
      <ul class="dx-principles">
        <li v-for="[icon, title, text] in t.items" :key="title">
          <span class="dx-principles__icon"><Icon :name="icon" /></span>
          <h3>{{ title }}</h3>
          <p v-html="withCode(text)" />
        </li>
      </ul>
    </section>
  </div>
</template>
