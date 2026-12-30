import { DXObject, toRaw } from 'dx-object-js';

const store = DXObject({});

// push, unshift and splice create the array when it ends up holding something.
store.cart.items.push({ id: 1 });
// pop and shift on nothing do nothing: no array appears.
store.cart.coupons.pop();

// A numeric key means "array" too…
store.order.lines[0].name = 'Coffee';

// …so when your keys are numeric ids, create the object first.
store.users = {};
store.users[1042].name = 'Ana';

console.log(toRaw(store.cart));
// → { items: [ { id: 1 } ] }
console.log(toRaw(store.order.lines));
// → [ { name: 'Coffee' } ]
console.log(toRaw(store.users));
// → { '1042': { name: 'Ana' } }

// Reading methods like map() aren't there until the array is: spread it instead.
console.log([...store.wishlist].map((item) => item.id));
// → []
