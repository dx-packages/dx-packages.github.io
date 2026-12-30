import DATAX, { DATAXReactivityAdapter, type IDATAXReactivityAdapter } from 'dx-data-js';

// Declare your properties once to get autocomplete.
declare module 'dx-data-js' {
  interface IDATAX {
    user: any;
    visits: any;
  }
}

// An adapter is typed by the interface it implements.
const plain: IDATAXReactivityAdapter = {
  create(initialValue) {
    let value = initialValue;
    return {
      get: () => value,
      set: (next) => {
        value = next;
      },
      update: (fn) => {
        value = fn(value);
      },
    };
  },
};

DATAXReactivityAdapter(plain);

DATAX.visits = 0;
DATAX.user = { name: 'Ana' };

DATAX.on('user', (property: string, value: unknown) => property !== 'name' || value !== '');
