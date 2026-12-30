import { useState, useSyncExternalStore } from 'react';
import { PersistenceForm, PersistenceFormSetFn } from 'dx-save-js';

// Once per app: a tiny store that React can subscribe to.
PersistenceFormSetFn((onChange) => {
  const values = {};
  const listeners = new Set();
  let version = 0;
  const form = new Proxy(values, {
    set(target, property, value) {
      onChange(property, value, form, form);
      target[property] = value;
      version++;
      listeners.forEach((listener) => listener());
      return true;
    },
  });
  const subscribe = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  };
  return { form, values, subscribe, getVersion: () => version };
});

export function AutosaveForm({ record, initial }) {
  const [status, setStatus] = useState('');
  const [store] = useState(() => {
    const store = PersistenceForm({ target: record }, {
      preUpdate: () => setStatus('Saving…'),
      updated: () => setStatus('Saved'),
      notUpdated: () => setStatus("Couldn't save"),
    });
    Object.assign(store.values, initial); // loading is not an edit
    return store;
  });
  useSyncExternalStore(store.subscribe, store.getVersion);

  return (
    <>
      <input
        aria-label="Title"
        value={store.values.title}
        onChange={(event) => (store.form.title = event.target.value)}
      />
      <small role="status">{status}</small>
    </>
  );
}
