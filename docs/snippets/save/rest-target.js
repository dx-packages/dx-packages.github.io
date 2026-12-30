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

// A fake fetch, so the example runs anywhere. Delete it in your app.
const fetch = async (url, { method, body }) => {
  console.log(method, url, body);
  return { ok: true, status: 200 };
};

// A target for a REST resource: this is the whole adapter.
function restTarget(url) {
  let changes = {};
  return {
    set(property, value) {
      changes[property] = value;
    },
    async save() {
      const body = JSON.stringify(changes);
      changes = {};
      const response = await fetch(url, { method: 'PATCH', body, keepalive: true });
      if (!response.ok) throw new Error(`HTTP ${response.status}`); // throwing = rollback
    },
    revert() {
      changes = {};
    },
  };
}

const { form } = PersistenceForm({ target: restTarget('/api/users/7') });

form.name = 'Ana';
form.newsletter = true;
await PersistenceFlush();
// → PATCH /api/users/7 {"name":"Ana","newsletter":true}
