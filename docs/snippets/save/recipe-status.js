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

let online = true;
const record = {
  set() {},
  async save() {
    if (!online) throw new Error('offline');
  },
  revert() {},
};

// The little "Saving… / Saved" label of every editor, in three hooks.
const status = (text) => console.log('status:', text); // element.textContent = text

const { form } = PersistenceForm({ target: record }, {
  preMutation: () => status('Editing…'),
  preUpdate: () => status('Saving…'),
  updated: () => status('All changes saved'),
  notUpdated: (failed) => status(`Couldn't save ${failed.join(', ')}. Your change was undone.`),
});

form.title = 'Hello';
// → status: Editing…
await PersistenceFlush();
// → status: Saving…
// → status: All changes saved

online = false;
form.title = 'Hello!';
// → status: Editing…
await PersistenceFlush();
// → status: Saving…
// ✖ DX Save: persistence save error: offline
// ⚠ DX Save: values NOT updated: [ 'title' ]
// → status: Couldn't save title. Your change was undone.
