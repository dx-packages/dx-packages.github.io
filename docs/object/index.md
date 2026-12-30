# DX Object

<LibraryHeader lib="object" />

Writing into nested data means checking every level first. DX Object wraps your object in a proxy that creates the missing levels for you, and tells you about every change.

::: code-group

```js [Without it]
report[country] ??= {};
report[country][month] ??= { orders: [] };
report[country][month].orders.push(total);
```

```js [With it]
const report = DXObject({});
report[country][month].orders.push(total);
```

:::

Try it: type a path, and watch what gets created.

<GhostDemo />

## Quick start

<<< @/snippets/object/quick-start.js

<RunExample id="object/quick-start" />

## When to use it

- Building objects from input: form fields, query builders, reports, imports.
- Knowing exactly what changed, at any depth: audit logs, undo, "unsaved changes".
- Reading data whose shape you don't control, without `?.` chains.

It is not a rendering or state library: it observes and completes an object, and leaves it a plain object.

## Next

- [Getting started](/object/getting-started)
- [Auto-vivification and ghosts](/object/auto-vivification), the one concept to understand
- [Recipes](/object/recipes)
