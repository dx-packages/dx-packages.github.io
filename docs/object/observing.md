# Observing changes

```js
DXObject(target, {
  onMutation: (path, payload, parent, root) => {},
});
```

`path` is an array of keys (`['user', 'address', 'city']`); `parent` is the proxy of the object that changed; `root` is the whole tree.

## What the payload is

| Change | `payload` |
| --- | --- |
| Assignment | The new value |
| Mutator method | `{ method, args, result }` |
| `delete` | `{ property, value }` (the removed value) |

<<< @/snippets/object/payloads.js

<RunExample id="object/payloads" />

Mutator methods are `push`, `pop`, `shift`, `unshift`, `splice`, `sort` and `reverse` on arrays, `set`, `delete` and `clear` on `Map`, `add`, `delete` and `clear` on `Set`, and the `set*` methods of `Date`. Add your own with `arrayMutators`.

## Maps, Sets and Dates

<<< @/snippets/object/collections.js

<RunExample id="object/collections" />

Changes to the values *inside* a `Map` or a `Set` are not observed: store them again, or keep them in plain objects.

## Ignore writes that change nothing

```js
const form = DXObject({}, { skipUnchanged: true, onMutation: save });
form.name = 'Ana'; // reported
form.name = 'Ana'; // skipped
```

Comparison is by `Object.is`, so assigning an equal but new object is still a change.

## Decide what missing reads return

<<< @/snippets/object/on-undefined.js

<RunExample id="object/on-undefined" />

## Errors

Blocked operations don't throw: they are dropped and reported to `onError(message, context)`, which defaults to `console.error`. If your `onMutation` throws, the change stays applied and the error goes to `onError` too.

::: info Want to save those changes?
`onMutation` runs *after* a change, without the previous value, so it can't drive [DX Save](/save/), which needs to know before. Use DX Save with a proxy or with [DX Data](/save/entities#with-dx-data).
:::
