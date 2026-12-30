import { DXObject } from 'dx-object-js';

const state = DXObject(
  { seen: new Set(), prices: new Map(), updated: new Date(0) },
  { onMutation: (path, change) => console.log(path.join('.'), change.method, change.args) },
);

state.seen.add('a');
// → seen add [ 'a' ]
state.prices.set('coffee', 2.5);
// → prices set [ 'coffee', 2.5 ]
state.updated.setFullYear(2027);
// → updated setFullYear [ 2027 ]

console.log(state.prices.get('coffee'), state.seen.has('a'));
// → 2.5 true
