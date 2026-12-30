import { useSyncExternalStore } from 'react';
import DATAX, { DATAXReactivityAdapter } from 'dx-data-js';

// Set the adapter once, before creating any property.
DATAXReactivityAdapter({
  create(initialValue) {
    let value = initialValue;
    let version = 0;
    const listeners = new Set();
    const get = () => value; // DATAX.name returns this function
    get.subscribe = (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    };
    get.version = () => version;
    const set = (next) => {
      value = next;
      version++; // objects change in place: compare versions, not values
      listeners.forEach((listener) => listener());
    };
    return { get, set, update: (fn) => set(fn(value)) };
  },
});

export function useDatax(name) {
  const property = DATAX[name];
  useSyncExternalStore(property.subscribe, property.version);
  return property();
}

DATAX.cart = { items: 0 };
DATAX.on('cart', () => {}); // watching it makes changes *inside* notify too

export function CartButton() {
  const cart = useDatax('cart');
  return <button onClick={() => cart.items++}>Cart ({cart.items})</button>;
}
