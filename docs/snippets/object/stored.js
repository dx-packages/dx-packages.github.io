import { DXObject } from 'dx-object-js';

const todo = DXObject(
  { items: [{ id: 1, done: false }, { id: 2, done: false }] },
  { onMutation: (path, value) => console.log(path.join('.'), value) },
);

// What you assign is stored as plain data, even when it was built from proxies.
const rest = todo.items.filter((item) => item.id !== 1);
todo.items = rest;
// → items [ { id: 2, done: false } ]

rest[0].done = true; // a plain object by now: nothing is reported

todo.items[0].done = false; // read it from the tree again to keep observing
// → items.0.done false
