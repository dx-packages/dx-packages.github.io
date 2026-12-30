# Troubleshooting

## My default value is never used

A ghost is an object, so it is truthy and not `undefined`. Unwrap it first:

```js
const theme = toRaw(settings.theme) ?? 'light';
```

## A counter gives `NaN`

```js
stats.visits = (stats.visits || 0) + 1;       // ✗ NaN the first time
stats.visits = (toRaw(stats.visits) ?? 0) + 1; // ✓
```

## `list.map is not a function`

The list doesn't exist yet. Spread it (`[...data.list].map(…)`) or create it first (`data.list = []`).

## My numeric ids created an array

A numeric key on a missing object creates an array. Create the object first: `data.users = {}`, then `data.users[1042].name = 'Ana'`.

## Changes through a variable are not reported

If the variable holds a result of `filter`, `map` or a spread, it is a plain object after you store it. Read it from the tree again: `data.items[0]`.

## `maxDepth (10) exceeded — write blocked`

The path is longer than `depth`. Raise it: `DXObject({}, { depth: 20 })`.

## `Prototype Pollution blocked at key: "constructor"`

A path used `__proto__`, `constructor` or `prototype`. They can't be used as keys.

## `onMutation skipped` for an object that is no longer part of the tree

You wrote through a reference whose object was replaced or removed. Read it again from the root.

## `RangeError: Maximum call stack size exceeded` with Vue

Versions before 6.1.0 could not be combined with Vue's `reactive()`, `ref()` or `toRaw()`. Update `dx-object-js` and follow [the Vue recipe](/object/recipes#use-it-with-vue).

## `structuredClone` throws `DataCloneError`

Proxies can't be cloned. Pass `toRaw(data)`.

## A property called `then` or `__something` can't be vivified

Promises, frameworks and test runners read certain names to find out what a value is, so they are `undefined` when missing. [These are the names](/object/auto-vivification#limits-of-vivification). Assign the object first: `data.__meta = {}`.
