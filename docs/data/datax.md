# DATAX store

```js
import DATAX from 'dx-data-js'; // or: import { DATAX } from 'dx-data-js'
```

## Read and write

```js
DATAX.user = { name: 'Ana' };    // create
DATAX.user.name = 'Luis';        // change
DATAX.count = 1;
DATAX.count = (n) => n + 1;      // a function updates the current value
delete DATAX.count;              // now undefined
```

A function assigned to an empty (`null` / `undefined`) property, or to one that holds a function, is stored as it is. Read properties by name: `Object.keys(DATAX)` and `JSON.stringify(DATAX)` don't list them.

## Intercept changes with `.on()`

The **set handler** runs before every change inside the object, at any depth. Return `false` to cancel it. The optional **get handler** can replace what is read.

<<< @/snippets/data/intercept.js

<RunExample id="data/intercept" />

The set handler receives `(property, value, proxy)`, with `this` set to the raw object being changed. Array methods arrive as the sets they make (`push` sets the index and then `length`), so validate the item before adding it.

## Validate replacing the whole object

`DATAX.user = {...}` doesn't run the set handler: pass a **replace handler** as the fourth argument.

<<< @/snippets/data/replace.js

<RunExample id="data/replace" />

## Stop with `.off()`

`DATAX.off('user')` restores the plain object. Each property has one interceptor at a time: release it before adding another.

## What can be intercepted

- Plain objects, arrays and class instances. `Date`, `Map`, `Set`, `File` and DOM nodes work normally, but their internal changes aren't intercepted.
- What you read from an intercepted property is a proxy: `DATAX.list.includes(item)` is `false` for the object you pushed. Compare ids.
- `structuredClone`, `postMessage` and IndexedDB don't take proxies: pass `JSON.parse(JSON.stringify(DATAX.user))`.
