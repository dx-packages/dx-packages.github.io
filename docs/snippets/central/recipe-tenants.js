import { $Config } from 'dx-central-js';

// On a server, $Settings is shared by every request. Per tenant, use $Config.
const base = { currency: 'USD', chat: false, limits: { seats: 5 } };
const overrides = { acme: { currency: 'EUR', chat: true } };
const cache = new Map();

function configFor(tenant) {
  if (!cache.has(tenant)) cache.set(tenant, $Config({ ...base, ...overrides[tenant] }));
  return cache.get(tenant);
}

console.log(configFor('acme').currency, configFor('acme').chat, configFor('acme').limits.seats);
// → EUR true 5
console.log(configFor('globex').currency, configFor('globex').chat);
// → USD false
console.log(configFor('acme') === configFor('acme'));
// → true
