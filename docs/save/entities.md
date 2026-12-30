# Watching your records

When your app already keeps records in a store, you don't need a form. Tell DX Save which classes to watch, and every object of those classes is auto-saved, each with its own queue.

<<< @/snippets/save/entities.js

<RunExample id="save/entities" />

## The three calls

```js
// 1. How does your store report changes? Call the callback with `this` = the object.
PersistenceReactiveSetFn((className, callback) => {
  const stop = myStore.on(className, function (property, value) {
    return callback.call(this, property, value);
  });
  return stop; // optional: an unsubscribe function
});

// 2. Where is each class saved? All of them at once: it replaces the previous sources.
PersistenceReactiveSetSource({
  User: (user) => users.recordOf(user.id),
  Settings: settingsRecord, // one record: no function needed
});

// 3. Watch a class.
const stop = PersistenceReactive('User', handlers, hooks, delay);
```

The source function receives the object that changed. Return the same target for the same record (cache it), `null` to skip the object, and never `undefined`: that rolls the edit back.

## With DX Data

[DX Data](/data/) reports changes before applying them, so it is a ready-made store for the engine:

<<< @/snippets/save/with-data.js

<RunExample id="save/with-data" />

- The object must be in `DATAX` **before** `PersistenceReactive()`.
- Replacing the whole object (`DATAX.settings = {...}`) is not an edit: change its properties.
- Before replacing it (to show another record) or stopping, `await PersistenceFlush()`.
