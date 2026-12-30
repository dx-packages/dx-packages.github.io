import { DXObject, toRaw } from 'dx-object-js';

const form = DXObject({}, {
  onMutation: (path, value) => console.log(path.join('.'), value),
});

// Nothing exists yet: every missing level is created for you.
form.user.address.city = 'Madrid';
// → user.address.city Madrid

// Arrays too, even before they exist.
form.cart.items.push({ sku: 'A-1', qty: 1 });
// → cart.items { method: 'push', args: [ { sku: 'A-1', qty: 1 } ], result: 1 }

// The plain object behind it, ready to send.
console.log(toRaw(form));
// → { user: { address: { city: 'Madrid' } }, cart: { items: [ { sku: 'A-1', qty: 1 } ] } }
