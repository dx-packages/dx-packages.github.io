import { PersistenceFlush, PersistenceForm, PersistenceFormSetFn } from 'dx-save-js';

// Some systems only tell you *after* the value changed (watchers, events, observers).
PersistenceFormSetFn((onChange) => {
  const values = { title: 'Draft' };
  const form = {
    values,
    // Your framework calls this once the value is already in place.
    changed(property, previousValue) {
      onChange(property, values[property], values, values, { previousValue });
    },
  };
  return form;
});

const record = {
  set: (property, value) => console.log('set', property, value),
  async save() {
    throw new Error('offline');
  },
  revert() {},
};

const form = PersistenceForm({ target: record });

const before = form.values.title;
form.values.title = 'Final'; // already applied…
form.changed('title', before); // …so say what it was before

await PersistenceFlush();
// → set title Final
// ✖ DX Save: persistence save error: offline
// ⚠ DX Save: values NOT updated: [ 'title' ]

console.log(form.values.title); // and that is why the rollback works
// → Draft
