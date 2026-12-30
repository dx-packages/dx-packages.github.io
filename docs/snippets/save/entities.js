import {
  PersistenceFlush,
  PersistenceReactive,
  PersistenceReactiveSetFn,
  PersistenceReactiveSetSource,
} from 'dx-save-js';

// Your store, reduced to its essence: objects of a class report changes before applying them.
const listeners = new Map();
const watched = (className, data) =>
  new Proxy(data, {
    set(target, property, value, proxy) {
      listeners.get(className)?.(proxy, property, value);
      target[property] = value;
      return true;
    },
  });

PersistenceReactiveSetFn((className, callback) => {
  listeners.set(className, (object, property, value) => callback.call(object, property, value));
  return () => listeners.delete(className);
});

// One target per record, always the same one for the same record.
const targets = new Map();
function userTarget(id) {
  if (!targets.has(id)) {
    let staged = {};
    targets.set(id, {
      set: (property, value) => (staged[property] = value),
      save: async () => console.log(`PATCH /users/${id}`, staged),
      revert: () => (staged = {}),
    });
  }
  return targets.get(id);
}

PersistenceReactiveSetSource({ User: (user) => userTarget(user.id) });
PersistenceReactive('User'); // every User object, present and future

const ana = watched('User', { id: 1, city: 'Quito' });
const luis = watched('User', { id: 2, city: 'Lima' });

ana.city = 'Cuenca';
luis.city = 'Cusco';

await PersistenceFlush();
// → PATCH /users/1 { city: 'Cuenca' }
// → PATCH /users/2 { city: 'Cusco' }
