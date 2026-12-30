import { computed, nextTick, shallowRef, triggerRef, watchEffect } from 'vue';
import DATAX, { DATAXReactivityAdapter } from 'dx-data-js';

// Set the adapter once, before creating any property.
DATAXReactivityAdapter({
  create(initialValue) {
    const ref = shallowRef(initialValue); // shallow: don't wrap what is inside
    return {
      get: () => ref.value,
      set: (value) => (ref.value = value),
      update: (fn) => {
        ref.value = fn(ref.value);
        triggerRef(ref); // objects change in place: always notify
      },
    };
  },
});

DATAX.cart = { items: 0 };
DATAX.on('cart', () => {}); // watching it makes changes *inside* notify too

// With an adapter, DATAX.cart is a function: call it to read.
const count = computed(() => DATAX.cart().items); // read the final value
watchEffect(() => console.log('badge:', count.value));
// → badge: 0

DATAX.cart().items++;
await nextTick();
// → badge: 1
