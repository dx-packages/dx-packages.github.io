# Persistence targets

A target (the "motor") is the object that stores the data.

| Method | Required | Purpose |
| --- | --- | --- |
| `set(property, value)` | yes | Stage a value. What it returns is ignored. |
| `save()` | yes | Persist what was staged. May be `async`. It must throw or reject when it fails. |
| `upload(blob, format, property)` | no | Upload files for this target, instead of the global handler. |
| `revert()` | no | Called after a failed `save()` to forget what was staged. |

## A REST API

<<< @/snippets/save/rest-target.js

<RunExample id="save/rest-target" />

## Why `revert()` matters

If your target keeps staged values after a failed `save()` (like a Parse object), the next save would send the failed value again, although the screen shows the previous one. The engine can't tell, so without `revert()` it warns once. An empty `revert()` is fine when your target only sends what was staged since the last save.

## One target per record

With a function (`target: (object) => …` or `PersistenceReactiveSetSource`), return the same target for the same record. Saves of one target never overlap, so a cache keeps them in order:

```js
const targets = new Map();

function targetFor(user) {
  if (!targets.has(user.id)) targets.set(user.id, restTarget(`/users/${user.id}`));
  return targets.get(user.id);
}
```

::: tip
Make sure `save()` has a timeout. A save that never settles blocks the following saves of that target and object.
:::
