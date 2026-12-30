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

const record = {
  staged: {},
  set(property, value) {
    this.staged[property] = value;
  },
  async save() {
    console.log('save', this.staged);
    this.staged = {};
  },
  revert() {
    this.staged = {};
  },
};

const { form, values } = PersistenceForm({
  target: record,
  // A handler shapes the value before it is saved: what it returns is stored.
  title: (value) => value.trim(),
  // Throwing refuses the edit, and the form goes back to the previous value.
  price: (value) => {
    const price = Number(value);
    if (!(price >= 0)) throw new Error('Price must be a positive number');
    return Math.round(price * 100) / 100;
  },
});
values.price = 10;

form.title = '  Coffee beans  ';
form.price = '19.999';
await PersistenceFlush();
// → save { title: 'Coffee beans', price: 20 }
console.log(values.title, values.price); // the form shows what was saved
// → Coffee beans 20

form.price = 'free';
await PersistenceFlush();
// ✖ DX Save: "price" handler error: Price must be a positive number
// ⚠ DX Save: values NOT updated: [ 'price' ]
console.log(values.price);
// → 20
