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
  set: (property, value) => console.log('set', property, value),
  async save() {},
  revert() {},
};

const { form, values } = PersistenceForm({ target: record });
values.address = { city: 'Lima', zip: '15001' };
values.tags = ['new'];

// Assign the whole value: the field that holds it is what gets saved.
form.address = { ...form.address, city: 'Cusco' };
form.tags = [...form.tags, 'vip'];

await PersistenceFlush();
// → set address { city: 'Cusco', zip: '15001' }
// → set tags [ 'new', 'vip' ]
