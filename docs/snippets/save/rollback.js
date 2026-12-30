import { PersistenceFlush, PersistenceForm, PersistenceFormSetFn } from 'dx-save-js';

PersistenceFormSetFn((onChange) => {
  const values = {};
  const form = new Proxy(values, {
    set(target, property, value) {
      onChange(property, value, form, form);
      target[property] = value;
      return true;
    },
  });
  return { form, values };
});

// A server that is down right now.
const record = {
  set() {},
  async save() {
    throw new Error('503 Service Unavailable');
  },
  revert() {},
};

const { form, values } = PersistenceForm({ target: record }, {
  notUpdated: (failed, intents) => console.log('lost:', intents.title.value),
});
values.title = 'Original';

form.title = 'Edited';
console.log('on screen:', values.title); // optimistic
// → on screen: Edited

await PersistenceFlush();
// ✖ DX Save: persistence save error: 503 Service Unavailable
// ⚠ DX Save: values NOT updated: [ 'title' ]
// → lost: Edited

console.log('on screen:', values.title); // rolled back
// → on screen: Original
