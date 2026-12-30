# DX Save

An **agnostic**, asynchronous, and reactive data persistence engine for JavaScript/TypeScript. Designed to seamlessly handle auto-saving, optimistic UI, debouncing, and error recovery without triggering infinite reactive loops.

## 🌟 What is it and what problems does it solve?

When building reactive web applications with auto-save capabilities (where data is persisted to the database as the user types), developers typically face three major challenges:

1.  **Network Overhead:** Sending an HTTP request for every single keystroke.
2.  **Race Conditions:** Two saves of the same record running at the same time, or a failed save wiping out something the user typed afterwards.
3.  **Infinite Reactive Loops (Rollback Hell):** If a save request fails and you revert the value in the frontend (Optimistic UI rollback), your reactive framework detects that rollback as a "new mutation" and tries to save it again, creating an infinite loop.

**DX Save** solves all of this automatically:
*   ⏱️ **Smart Debouncing:** Batches multiple mutations into a single request (defaults to 2000ms). Every object has its own queue, and a [source function](#one-record-per-object) sends each one to its own record. Edits that never pause are saved anyway after 5 times the delay.
*   🔒 **Serialized Saves:** The batches of one target, or of one object, never overlap: a batch waits for the previous save to finish, and edits made in the meantime are merged into it.
*   🛡️ **Reactive Loop Prevention:** Values written by the engine itself (rollbacks and write-backs) are flagged so your reactive listeners ignore them.
*   🔌 **100% Framework Agnostic (Dependency Injection):** Not tied to React, Vue, Angular, or Parse. You inject how it listens to changes and how it saves them.
*   🖼️ **Native File Management:** Intercepts URLs, Blobs, and `<input type="file">` automatically, uploads them, and attaches the resulting file object to the database record.
*   🤫 **Safe Logging:** Logs contain property names and error messages, never the values being saved.

---

## 🚀 Installation

```bash
npm install dx-save-js
```

ESM only (`import`). Node.js 18 or newer, or any modern browser. TypeScript declarations are included.

---

## 📦 Initialization & Setup (Dependency Injection)

Because the library is completely agnostic, it uses a **Fail-Fast** design. If you don't configure the engine, it will throw clear errors to help Developer Experience (DX).

The very first step in your application (e.g., `main.js` or `index.ts`) is to inject your framework's reactive behavior and your backend's upload logic.

```javascript
import { 
  PersistenceReactiveSetFn,
  PersistenceReactiveSetSource,
  PersistenceFormSetFn, 
  PersistenceInternalHandlerSet,
  PersistenceSetLogger,
} from 'dx-save-js';

// 1. How does your framework listen to global class/store changes?
//    The callback MUST be called with `this` set to the mutated object and
//    BEFORE the new value is applied (the engine reads the previous value from it).
//    If your framework only notifies afterwards, pass the old value yourself:
//    callback.call(object, property, value, { previousValue })
PersistenceReactiveSetFn((className, callback) => {
  // Example using a hypothetical reactive store 'MyStore'
  return MyStore.on(className, function(property, value) {
    return callback.call(this, property, value); 
  }); // optional: return an unsubscribe function
});

// 2. (Optional) Where is each class saved? Call it once, with all of them: it replaces the
//    previous sources. Use a function when there are several objects
//    of the class: it receives the object and returns its record.
PersistenceReactiveSetSource({
  'User': (user) => MyUserDB.recordOf(user.id),
  'Settings': MyGlobalSettingsDBInstance // a single record: no function needed
});

// 3. How do individual forms interact with the engine?
PersistenceFormSetFn((engineCallback) => {
  // Return what your app will use as the form. This one is a plain Proxy; a reactive form
  // system would call `engineCallback(property, value, object, rootObject)` in the same way.
  const values = {}; // the data behind the form: see "Loading a record" below
  const form = new Proxy(values, {
    set(target, property, value) {
      engineCallback(property, value, form, form); // first notify...
      target[property] = value;                    // ...then apply
      return true;
    }
  });
  return form;
});

// 4. How are files (Images/Documents) uploaded to your server?
PersistenceInternalHandlerSet('Upload', async (fileName, blob) => {
  const formData = new FormData();
  formData.append('file', blob, fileName);
  const res = await fetch('/api/upload', { method: 'POST', body: formData });
  if (!res.ok) throw new Error(`Upload failed (HTTP ${res.status})`); // otherwise the error would be saved as the file
  return await res.json(); // Return the object/reference the DB expects
});

// 5. (Optional) Where do logs go? Warnings and errors use `console` by default,
//    info logs are silent. Pass `null` to silence everything.
PersistenceSetLogger({ info: console.debug, warn: console.warn, error: console.error });
```

### Loading a record

Whatever is assigned through the form is an edit, so filling it that way would save the record again as soon as it opens. `PersistenceForm()` returns what your `PersistenceFormSetFn` function returns, so make it return the data behind the form too:

```javascript
PersistenceFormSetFn((engineCallback) => {
  const values = {};
  const form = new Proxy(values, {
    set(target, property, value) {
      engineCallback(property, value, form, form);
      target[property] = value;
      return true;
    }
  });
  return { form, values }; // instead of `return form`
});

// When the view opens:
const { form, values } = PersistenceForm({ target: record });
Object.assign(values, { title: 'The saved title' }); // not an edit
form.title = 'A new one';                             // an edit
```

---

## 🔌 The persistence target ("motor")

Whatever receives the data (a Parse object, a Firebase doc, your own API wrapper) must implement:

| Method | Required | Purpose |
| :--- | :---: | :--- |
| `set(property, value)` | ✅ | Stages a value on the record. |
| `save()` | ✅ | Persists the staged values. May be `async`. It must throw (or reject) when it fails: whatever it returns counts as saved. |
| `upload(blob, format, property)` | ➖ | Replaces the global `Upload` handler for this target. |
| `revert()` | ➖ | Called after a failed `save()` so the record forgets the values already `set()` (e.g. Parse's `revert()`). |

Implement `revert()` if your target keeps the values already `set()` after a failed `save()` (like a Parse object): without it, the next save sends the one that failed again, although the screen shows the previous one. The engine can't tell, so it warns once when a save fails and there is no `revert()`; an empty one is fine if your target only sends what was `set()` since the last `save()`.

### One record per object

`set()` and `save()` don't say which object changed. If several objects are saved, give the engine a **function that returns the target of each object** instead of a single target; otherwise they all write to the same record (the engine warns when two of them save the same property). It may be `async`, and it should return the same target for the same record.

```javascript
// PersistenceReactive: receives the mutated object
PersistenceReactiveSetSource({
  'User': (user) => MyUserDB.recordOf(user.id),
  // Return null for the objects that are not saved, such as the list that holds the records
  'Users': (object) => (Array.isArray(object) ? null : MyUserDB.recordOf(object.id))
});

// PersistenceForm: receives the mutated object and the root of the form
PersistenceForm({
  target: (object, root) => (object === root ? ownerRecord : petRecord)
});
```

A nested object or list is an object of its own too. With a single target, `user.address.city = 'Paris'` calls `set('city', 'Paris')`, and `user.tags.push('new')` calls `set('0', 'new')`, without a word about `address` or `tags`. To save them in the field that holds them, assign the whole value:

```javascript
user.address = { ...user.address, city: 'Paris' }; // set('address', { ... })
user.tags = [...user.tags, 'new'];                 // set('tags', [ ... ])
```

If the function throws or returns nothing, the edit is rolled back and reported through `notUpdated`. If it returns `null`, the change is left as it is and nothing is saved.

The function is called when the save starts, not when the user edits, so it must depend only on the object it receives. If one form is used for one record after another, an edit that is still waiting would reach the wrong one: create a form for each record, or `await PersistenceFlush()` before changing it.

---

## 📖 Core Use Cases & Examples

### Use Case 1: Auto-saving Forms (`PersistenceForm`)

Ideal for views where you have a specific form editing a specific database record. Changes are debounced, grouped, and sent automatically.

```javascript
import { PersistenceForm } from 'dx-save-js';

// Assume this is your DB record instance (Parse Object, Firebase Doc, Custom API wrapper)
// It MUST implement .set() and .save() methods, otherwise PersistenceForm throws a TypeError.
const myArticleDBRecord = {
  set: (prop, val) => { /* logic */ },
  save: async () => { /* logic */ }
};

// 1. Instantiate the persistence form
const form = PersistenceForm(
  {
    // The 'target' is mandatory. It's the DB record instance.
    target: myArticleDBRecord, 
    
    // You can format specific properties BEFORE they hit the DB
    price: async (newValue, oldValue, intentObj) => Number(newValue).toFixed(2) 
  }, 
  {
    // Lifecycle Hooks
    preMutation: (prop, val) => console.log(`About to mutate ${prop}`),
    updated: function (savedProps, intents) { console.log('Successfully saved!', savedProps); },
    notUpdated: function (failedProps, intents) { console.error('Save failed, rolled back:', failedProps); }
  },
  1500 // Debounce delay in ms (Defaults to 2000ms)
);

// 2. Connect to your UI (Depends on your framework)
document.querySelector('#titleInput').addEventListener('input', (e) => {
  // The engine takes over from here
  form.title = e.target.value;
});
```

What the handler of a property returns is what gets saved, and what the object shows then. If it only checks the value, it has to return it as well: with nothing returned, `undefined` is saved. To refuse a value, throw an error: the edit is rolled back.

### Use Case 2: Global Entity Tracking (`PersistenceReactive`)

If your application has a global reactive state (e.g., a Store where all "User" records live), you can tell the engine to watch an entire class globally. Each instance gets its own debounce queue.

```javascript
import { PersistenceReactive } from 'dx-save-js';

// Watch for any reactive change in the 'User' class
PersistenceReactive(
  'User', 
  {
    // Specific property handlers (interceptors)
    password: async (val) => await encryptPassword(val)
  },
  {
    // `this` is the mutated object
    updated: function (savedProps) { toast.success(`User updated: ${savedProps.join(', ')}`); }
  },
  2000 // Optional debounce delay in ms
);
```

### Use Case 3: Painless Image & File Uploads

Uploading files asynchronously before attaching them to a database record is notoriously difficult. The engine provides a magic `images` handler. Just tell it which properties are expected to hold files.

```javascript
const form = PersistenceForm({
  target: myProfileRecord,
  // Tell the engine: "The 'avatar' and 'cover' properties contain files"
  images: { properties: ['avatar', 'cover'] } 
});

// From your UI, you can pass a web URL. 
// The engine will fetch() it (with a non-2xx response the property is not saved), convert it to a Blob,
// call your injected 'Upload' handler, and finally set the resulting file object to the
// DB record. The UI keeps showing `{ url: webPath }`.
form.avatar = { 
  format: 'png', 
  webPath: 'https://example.com/new-photo.png' 
};

// OR, you can pass a native FileList from an <input type="file">.
// `format` is optional: it is taken from the file name or MIME type.
form.cover = { files: fileInputElement.files };

// OR a Blob / File directly.
form.cover = canvasBlob;

// null (or undefined) removes the file: it is saved as it is, without uploading anything.
form.avatar = null;
```

If one of those properties has a handler of its own too, the handler replaces the upload.

### Use Case 4: Saving before the page closes (`PersistenceFlush`)

Edits wait for the debounce delay, so closing the page right after typing would lose them. `PersistenceFlush()` saves everything that is waiting, from any form or class, and resolves when those saves and the ones already in flight have finished.

```javascript
import { PersistenceFlush } from 'dx-save-js';

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') PersistenceFlush();
});

// Also useful before navigating or logging out:
await PersistenceFlush();
```

The browser may cancel normal requests when the page closes: use `fetch(url, { keepalive: true })` in your `save()`. The saves of one target wait for each other, and so do the ones of one object: if several objects share a target, only the first request leaves before the page closes.

Don't `await` it inside a property handler, a `save()` or a target function: they are part of the save it would wait for.

---

## ⚙️ Lifecycle Hooks API

The engine exposes a hook system so you can react to events (like showing spinners or toast notifications) without coupling UI logic to the data engine. Hooks only *observe*: an exception thrown by a hook is logged as a warning and never affects persistence.

Passed as the second argument (`hooks` object) to `PersistenceForm` or `PersistenceReactive`:

| Hook | Execution Timing | Parameters |
| :--- | :--- | :--- |
| `preMutation` | *(Form only)* Fired immediately when a change is detected, *before* it is queued. If it is `async`, queuing does not wait for it, so edits keep their order. | `(property, value, object, root)` — `this` is the form |
| `postMutation`| *(Form only)* Fired after the change is queued and `preMutation` has finished. | `(property, value, object, root)` — `this` is the form |
| `preUpdate` | Fired when the debounce finishes, right before calling `.save()`. Not fired when there is nothing to save. | `(toSaveArray, notToSaveArray)` — `this` is the object |
| `updated` | Fired if the persistence engine successfully saved the data (or if the class has no persistence source, once its handlers have run). | `(savedPropsArray, saveIntentsObject)` — `this` is the object |
| `notUpdated` | Fired if a value could not be saved and the Optimistic UI Rollback was applied. | `(failedPropsArray, saveIntentsObject)` — `this` is the object |

Each intent holds the `previousValue` and the `value` that was sent, already processed by its handler or uploaded. To retry a save, assign what the user wrote: assigning that `value` would process it twice.

Properties that end up with the value they started with (`"A" → "B" → "A"` inside one debounce window) are not saved and are not reported as failures.

---

## 🧠 Architecture Deep Dive: The Reactive Rollback Engine

One of the strongest features of this library is its Optimistic UI error handling.

1. User changes the Title from "A" to "B".
2. The UI instantly displays "B" (Optimistic).
3. The engine batches the intent and tries to save "B" to the server.
4. The server throws a 500 Error (or validation fails).
5. The engine silently restores the UI state back to "A" (`previousValue`) and calls `target.revert()` if it exists.

**The Challenge:** If we programmatically change the UI back to "A", reactive frameworks (Vue, MobX, Signals) will detect this as a *new mutation* and try to save "A" to the server, creating a ghost request or an infinite loop.

**The Engine's Solution:** Every write made by the engine (rollbacks, and write-backs of values transformed by handlers or uploads) is a *system write*: it is recognised while it happens and, for a moment (100 ms), by its value, so frameworks that notify later are covered too. Both `PersistenceForm` and `PersistenceReactive` ignore those events, cleanly breaking the infinite loop. If your own listeners need to know, the object has a temporary `__isSystemRollback` flag during the write. It is non-enumerable, so standard parsers (like `JSON.stringify` or SDKs like Parse) will not accidentally save it.

**Edits made while a save is in flight** are never clobbered: if the user types again before a failing save is rolled back, their newer value is kept and, should that newer edit fail too, it rolls back to the last value that was really persisted.

**A list that is watched** (one whose framework notifies each change, the items that are taken out too) is rolled back item by item: the items that a failed save added are taken out, the ones that it took out come back, and the list ends where its record does. One case has no way back: an added item that was not saved (its save failed, or the target refused it), when another one was added after it and saved. It stays in the list, and the engine logs an error.

Each item goes back to its own place. If you take out the last two items one after the other, and only the second removal is saved, the last item comes back with an empty place before it, in the list and in its record.

Its target receives each item by its index: `set('2', item)` when it is added or changed, `set('2', undefined)` when it is taken out, and `set('length', n)` after them when the items don't leave the record with that length: when the list gets shorter, or longer without new items (`list.length = 5`). A `push()` only sets its item. That length is a number, and it is the one of what the record has: it doesn't count the added items that are still waiting to be saved or were not saved, and it counts the ones whose removal was not saved.

> **Contract:** the engine reads the previous value from the object when it is notified, so your reactive listener must call the engine *before* the new value is applied. Frameworks that only notify afterwards (e.g. a `watch` callback) must pass the old value as the last argument: `callback.call(object, property, value, { previousValue })` or `engineCallback(property, value, object, root, { previousValue })`. Without it the engine takes the new value for the previous one: a text or a number that changes once is not saved (the engine warns about it, once), and what is saved can't be rolled back.
>
> For the same reason, an object that was changed in place can't be rolled back: assign a new one (`form.tags = [...form.tags, 'new']` instead of `form.tags.push('new')`), unless your framework also notifies the changes inside it (they are then saved [as those of another object](#one-record-per-object)).
>
> A list that is notified after its changes needs two things more. The items that a shorter `length` takes out are gone by then: notify each of them first, with its `previousValue`, or only their places come back. And when an item is added beyond the end (`list[5] = item`), notify the `length` too, with the one that the list had, or the empty places before that item stay when its save fails.
>
> Only the properties with a text key are saved. The index of a list may be notified as a number; symbol keys are ignored.
>
> The engine writes with `object[property] = value`. If your objects ignore that, like the stores of Solid, give it one that applies the change in its own way.
>
> Whatever your code writes in the object is an edit, also inside `save()`. Keep the fields that the server generates (`updatedAt`...) out of the watched object, or each save would start another one.
>
> Watch each object with a single form or subscription. If two of them are notified of the same changes, each one saves them on its own, to its own target: with one target they are sent twice, and after a save that fails the object may not be what its record holds. A form that takes the place of another one is another matter, as when a view is closed and opened again: it is the only one that is told the edits from then on, and they are saved after the ones that the first form was still waiting to save.
>
> To see rollbacks on screen, the object given to the engine must be the reactive one (its proxy), not the raw data behind it.
>
> A save that never settles blocks the following saves of the same target and of the same object, so make sure your `save()` and `upload()`, and the server of a `webPath`, have timeouts.

### With `dx-data-js`

Version 5.0.0 or newer. Each class is a property of `DATAX`, which must hold its object before `PersistenceReactive()` is called:

```javascript
import DATAX from 'dx-data-js';

PersistenceReactiveSetFn((className, callback) => {
  DATAX.on(className, function (property, value, proxy) {
    return callback.call(proxy, property, value); // the proxy: that way rollbacks reach the screen
  });
  return () => DATAX.off(className);
});
```

- Replacing the whole object (`DATAX.User = { ...DATAX.User, name: 'Eva' }`) isn't an edit, so it isn't saved: change its properties (`DATAX.User.name = 'Eva'`).
- Before you replace it (to show another record, for example) or stop watching it, `await PersistenceFlush()`. Otherwise, a save that fails later can't undo its change on screen.

The `onMutation` of `dx-object-js` can't be the listener of the engine: it runs once the value is applied, and it doesn't give the previous one.

---

## 🧪 Development

```bash
npm test
```

Uses the built-in `node:test` runner (Node.js 20.11 or newer); no dependencies required.

---

## 📝 License

MIT License.

Copyright © 2026 [OKZGN](https://okzgn.com)

See [CHANGELOG.md](CHANGELOG.md) for release notes.
