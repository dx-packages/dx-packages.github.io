# Auto-saving forms

`PersistenceForm(handlers, hooks, delay)` binds one form to one target (or to [several records](#several-records)).

## Format and validate

A property handler receives `(value, previousValue, intent)` and **what it returns is what gets saved**. Return the value even if you only checked it. Throw to refuse the edit.

<<< @/snippets/save/handlers.js

<RunExample id="save/handlers" />

Handlers may be `async` (for example, to check a username on the server).

## Show the status

Hooks only observe: their return values are ignored and their errors are logged.

<<< @/snippets/save/recipe-status.js

<RunExample id="save/recipe-status" />

## Nested objects and lists

A nested object is an object of its own: with one target, `form.address.city = 'Cusco'` would call `set('city', …)`, without a word about `address`. To save the whole field, assign it:

<<< @/snippets/save/nested.js

<RunExample id="save/nested" />

If your framework also reports changes inside nested objects and lists, they are saved as separate objects; [lists are rolled back item by item](/save/rollback#lists).

## Several records

`set()` and `save()` don't say which object changed. When a form edits more than one record, give a **function** as `target`:

```js
PersistenceForm({
  target: (object, root) => (object === root ? ownerRecord : petRecord),
});
```

- Return the **same** target for the same record.
- Return `null` for objects that are not saved.
- It is called when the save starts, so it must depend only on what it receives.

If one view is reused for one record after another, create a form per record, or `await PersistenceFlush()` before switching.
