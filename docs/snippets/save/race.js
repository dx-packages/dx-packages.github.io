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

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// A slow server whose first request times out.
let attempts = 0;
const record = {
  staged: {},
  set(property, value) {
    this.staged[property] = value;
  },
  async save() {
    const body = this.staged;
    this.staged = {};
    const attempt = ++attempts;
    await sleep(50);
    if (attempt === 1) throw new Error('timeout');
    console.log('saved', body);
  },
  revert() {},
};

const { form, values } = PersistenceForm({ target: record });
values.title = 'Draft';

form.title = 'Version 1';
const first = PersistenceFlush(); // the first request leaves

await sleep(10);
form.title = 'Version 2'; // typed while the first request is in flight

await first;
// ✖ DX Save: persistence save error: timeout
// ⚠ DX Save: values NOT updated: [ 'title' ]

// The failed save does not undo what was typed after it.
console.log(values.title);
// → Version 2

await PersistenceFlush();
// → saved { title: 'Version 2' }
