# Errors and rollback

The screen changes at once (optimistic UI). If the save fails, the engine puts the old value back, calls `revert()` and tells you in `notUpdated`.

<<< @/snippets/save/rollback.js

<RunExample id="save/rollback" />

## Typing while saving

A newer edit is never overwritten by the rollback of an older one. If the newer one fails too, the screen goes back to the last value that really was saved.

<<< @/snippets/save/race.js

<RunExample id="save/race" />

## What fails, and how

| What happens | Result |
| --- | --- |
| A handler throws | That property is rolled back; the others are saved. |
| `set()` or `upload()` throws | Same. |
| `save()` throws | The whole batch is rolled back, then `revert()` runs. |
| The target function returns `undefined` or throws | The edit is rolled back. |
| The target function returns `null` | Nothing is saved and the screen keeps the value. |

Logs contain property names and error messages, never the values.

## Retrying

`intents[property].value` in `notUpdated` is what was sent (already processed by its handler). To retry, assign what the user typed, not that value, or it would be processed twice.

## Before the page closes

```js
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') PersistenceFlush();
});
```

`PersistenceFlush()` saves everything waiting and resolves when it's done. It never rejects. Browsers may cancel requests when a page closes: use `fetch(url, { keepalive: true })`. Don't `await` it inside a handler, `save()` or a target function.

## Lists

A list that your framework watches item by item is rolled back item by item: added items are removed, removed ones come back. Its target receives each item by index (`set('2', item)`, `set('2', undefined)` when removed, and `set('length', n)` when needed). One case can't be undone: an item whose save failed when another one was added after it and saved; the engine logs an error.

## If your code needs to know it was a rollback

While the engine writes, the object has a non-enumerable `__isSystemRollback` flag, so your own listeners can ignore those writes. The engine already ignores them.
