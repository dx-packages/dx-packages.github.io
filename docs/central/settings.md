# $Settings and $Config

## `$Settings`: the global one

Call it to add keys; use it as an object to read them. Calling it again adds **new** keys; existing ones can't be changed.

<<< @/snippets/central/quick-start.js

<RunExample id="central/quick-start" />

## `$Config`: your own instances

<<< @/snippets/central/config.js

<RunExample id="central/config" />

## Calls are all or nothing

<<< @/snippets/central/atomic.js

<RunExample id="central/atomic" />

## What you can store

- Plain objects, arrays, functions and primitives. They are **copied** and locked at every depth.
- `Date`, `Map`, `Set`, `RegExp`, `Promise` and class instances with methods are rejected: they can't be locked whole. Store a plain value, or a function that returns the instance: `{ db: () => db }`.
- Functions are frozen (the original function too).
- Arrays are locked by index; `push`, `splice` or `sort` throw. Use `map` or `filter` to derive new ones.

## Working with the values

- `{ ...$Settings }`, `Object.keys()`, `in` and `JSON.stringify()` work.
- Nested objects have no prototype: use `'key' in object`, not `object.hasOwnProperty()`.
- `$Settings` and configurations are functions, so `console.log($Settings)` prints a function: spread it.
- `structuredClone`, `postMessage` and IndexedDB need a copy: `JSON.parse(JSON.stringify($Settings))`.

## In tests

There is no reset: that is the point. In tests, use `$Config`, or run test files in separate processes.
