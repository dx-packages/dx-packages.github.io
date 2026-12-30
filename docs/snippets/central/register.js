import { $Central, $Register } from 'dx-central-js';

// Each module contributes what it owns, in whatever order it loads.
$Register({ theme: { primary: 'blue' }, menu: ['home'] }); // core
$Register({ theme: { primary: 'red', dark: true }, menu: ['shop'] }); // a plugin

// A live, read-only view of everything registered.
const app = $Central();
console.log(app.theme.primary, app.theme.dark); // first one wins, new keys are added
// → blue true
console.log([...app.menu]); // a list is one value: the first is kept whole
// → [ 'home' ]

$Register({ analytics: { id: 'G-1' } }); // modules that load later show up too
console.log(app.analytics.id);
// → G-1

// Or merge the registry into a local object. Your keys win.
const page = $Central({ title: 'Checkout', theme: { primary: 'green' } });
console.log(page.title, page.theme.primary, page.theme.dark);
// → Checkout green true
