import DATAX from 'dx-data-js';
import {
  PersistenceFlush,
  PersistenceReactive,
  PersistenceReactiveSetFn,
  PersistenceReactiveSetSource,
} from 'dx-save-js';

// DX Data reports each change before applying it: exactly what the engine needs.
PersistenceReactiveSetFn((name, callback) => {
  DATAX.on(name, function (property, value, proxy) {
    return callback.call(proxy, property, value); // the proxy, so rollbacks reach the screen
  });
  return () => DATAX.off(name);
});

PersistenceReactiveSetSource({
  settings: {
    set: (property, value) => console.log('set', property, value),
    save: async () => console.log('save'),
    revert() {},
  },
});

DATAX.settings = { theme: 'light', fontSize: 14 }; // must exist before it is watched
PersistenceReactive('settings');

DATAX.settings.theme = 'dark';
DATAX.settings.fontSize = 16;
await PersistenceFlush();
// → set theme dark
// → set fontSize 16
// → save

console.log(DATAX.settings.theme);
// → dark
