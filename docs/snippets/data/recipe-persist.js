import DATAX from 'dx-data-js';

// In a browser this is window.localStorage. The stand-in makes the example run anywhere.
const saved = new Map([['prefs', '{"theme":"dark"}']]);
const localStorage = {
  getItem: (key) => saved.get(key) ?? null,
  setItem: (key, value) => saved.set(key, value),
};

// A DATAX property that remembers itself.
function persisted(name, defaults) {
  DATAX[name] = { ...defaults, ...JSON.parse(localStorage.getItem(name) ?? '{}') };
  let scheduled = false;
  DATAX.on(name, () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      localStorage.setItem(name, JSON.stringify(DATAX[name]));
      console.log('stored', localStorage.getItem(name));
    });
  });
}

persisted('prefs', { theme: 'light', fontSize: 14 });
console.log(DATAX.prefs.theme, DATAX.prefs.fontSize);
// → dark 14

DATAX.prefs.fontSize = 18;
DATAX.prefs.theme = 'light';
// → stored {"theme":"light","fontSize":18}
