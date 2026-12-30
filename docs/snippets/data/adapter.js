import { DATAX, DATAXReactivityAdapter } from 'dx-data-js';

// An adapter wraps each property in your reactive primitive. This one is a tiny signal.
DATAXReactivityAdapter({
  create(initialValue) {
    let value = initialValue;
    const listeners = new Set();
    const get = () => value; // DATAX.name returns this function
    get.subscribe = (listener) => listeners.add(listener);
    const set = (next) => {
      value = next;
      listeners.forEach((listener) => listener(value));
    };
    // update() must notify even when it gets the same object back.
    return { get, set, update: (fn) => set(fn(value)) };
  },
});

DATAX.count = 0;
DATAX.count.subscribe((n) => console.log('count is', n));

DATAX.count = 1;
// → count is 1
DATAX.count = (n) => n + 1;
// → count is 2
console.log(DATAX.count());
// → 2
