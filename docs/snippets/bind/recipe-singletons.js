import { Bind, Registry } from 'dx-bind-js';

class Database {
  constructor() {
    console.log('connecting…');
  }
}

Registry({ service: { db: Database } });

const instances = new Map();
const isClass = (value) =>
  typeof value === 'function' && /^class\b/.test(Function.prototype.toString.call(value));

// One instance per class, created the first time it is bound.
const singletons = (value) => {
  if (!isClass(value)) return value;
  if (!instances.has(value)) instances.set(value, new value());
  return instances.get(value);
};

const inject = (target) => Bind(target, { namespaces: ['service'], lowerMode: singletons });

const users = inject({});
// → connecting…
const orders = inject({});
console.log(users.service.db === orders.service.db);
// → true
