<script setup>
import { reactive, ref } from 'vue';
import { PersistenceForm, PersistenceFormSetFn } from 'dx-save-js';

// Once per app (main.js): a reactive object that reports each change first.
PersistenceFormSetFn((onChange) => {
  const values = reactive({});
  const form = new Proxy(values, {
    set(target, property, value) {
      onChange(property, value, form, form);
      target[property] = value;
      return true;
    },
  });
  return { form, values };
});

const props = defineProps({
  record: { type: Object, required: true }, // anything with set() and save()
  initial: { type: Object, required: true },
});

const status = ref('');
const { form, values } = PersistenceForm({ target: props.record }, {
  preUpdate: () => (status.value = 'Saving…'),
  updated: () => (status.value = 'Saved'),
  notUpdated: () => (status.value = "Couldn't save"),
});
Object.assign(values, props.initial); // loading is not an edit
</script>

<template>
  <input v-model="form.title" aria-label="Title" />
  <small role="status">{{ status }}</small>
</template>
