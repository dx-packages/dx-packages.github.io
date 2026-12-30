import { DXObject, toRaw } from 'dx-object-js';

const data = DXObject({}, {
  depth: 3, // paths longer than 3 keys can't be created
  onError: (message) => console.log(message),
});

// Prototype pollution is blocked on reads, writes and deletes.
console.log(data.constructor);
// → undefined
data.__proto__ = { isAdmin: true };
// → Prototype Pollution blocked at key: "__proto__"
console.log({}.isAdmin);
// → undefined

// Depth: a safety net for paths that come from outside.
data.a.b.c = 'fits';
data.a.b.c2.d = 'too deep';
// → maxDepth (3) exceeded — write blocked
console.log(toRaw(data));
// → { a: { b: { c: 'fits' } } }
