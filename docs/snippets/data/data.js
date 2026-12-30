import { DATA } from 'dx-data-js';

DATA.volume = 5;

// The set interceptor's return value is what gets stored.
const clamp = DATA.on('volume', (value) => Math.min(10, Math.max(0, value)));
DATA.volume = 42;
console.log(DATA.volume);
// → 10

// Interceptors stack, in the order they were added.
DATA.on('volume', (value) => console.log('volume is now', value));
DATA.volume = -3;
// → volume is now 0

clamp.off(); // remove just that one
DATA.volume = 99;
// → volume is now 99

// The third argument intercepts reads: format on the way out.
DATA.price = 9.5;
DATA.on('price', null, (value) => `${value.toFixed(2)} €`);
console.log(DATA.price);
// → 9.50 €
