# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project adheres to [Semantic Versioning](https://semver.org/).

## [3.1.0] - 2026-12-30

### Fixed
- **Nothing was saved for proxies that answer missing properties with a truthy object:** every edit was taken for one of the engine's own writes and ignored.
- With listeners that also notify deletions, a rollback tried to save the internal `__isSystemRollback` flag, in an endless loop while saves kept failing.
- **Different objects were saved to the same record.** `set()` doesn't say which object changed, so two instances of a class, or a form and its nested objects, overwrote each other. A source or `target` can now be a function that returns the record of each object, and a warning is logged when two objects save the same property to one target.
- Saves of different objects that share a persistence target overlapped. They now run one after another.
- **Endless saves with frameworks that show objects as proxies** (Vue's `watch`), when a handler or an upload returned an object, and with the ones that notify with `setTimeout`: the engine didn't recognise its own writes.
- Rollbacks failed on sealed objects and on frameworks that reject the internal flag (the `$state` of Svelte 5).
- An item added to a list was left as `undefined` when its save failed. It is now taken out, with the empty places that it left before it (`list[5] = item` in a shorter list). If another item was added after it and saved in the meantime, it can't be: it stays, and an error is logged. An item that filled an empty place leaves it empty again.
- Shortening a list with `length` (`list.length = 0`) was not rolled back. The items that it takes out are now edits too, as with `splice()`, so the target receives them and they come back if the save fails.
- The `length` of a list reached the target as it was assigned, even when a rollback had changed the list since then or the target had refused one of its items: the record could lose an item that had come back, or get the place of one that was never saved. It is now the length of what the record has, as a number, and it is sent after the items, only when they don't leave the record with it: when the list gets shorter, or longer without new items.
- A change that the app makes in reaction to a rollback (e.g. clearing the city when the country changes) was ignored. It is now an edit like any other.
- When a view was closed and opened again while a save was in flight, the end of that save overwrote the edits made in the new one: with the saved value, or with the previous one when it failed. And what the closed view was still waiting to save could reach the record after those newer edits. The saves of an object now keep the order of its edits, whichever form or subscription asks for them.
- A `preUpdate` hook that changed the lists it receives changed what was reported afterwards.
- An edit made while the form was being created threw an unhandled rejection.
- A logger that is an instance of a class was silent, and an error that can't be converted to a string (`Object.create(null)`) stopped the rollback.
- The format taken from the MIME type kept its parameters (`csv;charset=utf-8`, `svg+xml`).
- A file property could not be cleared: `null` failed as "incompatible" and brought the old file back. A `Blob` / `File` assigned directly is now uploaded, as the README said.
- Edits without pauses were never saved. They are now saved after 5 times the delay at most.
- After a handler transformed a saved value, a failed newer edit rolled back to the untransformed one.
- An edit notified after its value had been applied was dropped without a trace. It now logs a warning, once.
- README: the `PersistenceFormSetFn` example returned a function, so assigning to `form.title` saved nothing. The installation and import names were also wrong (`dx-save` instead of `dx-save-js`).

### Added
- `PersistenceFlush()` saves the waiting edits immediately, e.g. before the page closes.
- Persistence sources and `PersistenceForm`'s `target` accept a function, `(object, root) => target`. It returns `null` for the objects that are not saved.
- Listeners that notify after applying the value can pass `{ previousValue }` as the last argument.
- A warning, once, when a save fails and the target has no `revert()`.
- The README explains how to load a record in a form, how nested objects are saved, what a handler must return, how to use it with `dx-data-js`, what `save()` must do when it fails, when a target function is called, which changes can't be rolled back, and why an object should be watched by a single form or subscription.

### Changed
- One save that never ends now holds the following ones of the same target, whatever object they come from, and the ones of the same object, whichever form or subscription asks for them. Use timeouts, or a function that returns the target of each object.
- TypeScript: `target` and the sources may be functions, so code that reads `handlers.target.save` from a variable of the exported types must narrow it first. `set()`, `revert()`, the hooks and the listeners may return anything. The callbacks that your listeners call take the property as `string | number | symbol`, as a `Proxy` gives it.
- Symbol keys are ignored. They were never saved, but the hooks of a form ran for them.

## [3.0.0] - 2026-10-31

### Fixed
- **Custom upload motors were broken.** `images` uploads called `upload()` on a boolean (`persistenceMotorObjectIsCustom.upload`) instead of on the motor, so every save through a motor-provided `upload()` failed with `... .upload is not a function`.
- **`PersistenceReactive` lost changes between instances.** There was one debounce per class name and the last `this` won, so when two objects of the same class changed within the debounce window only the last one was persisted. Each instance now has its own queue.
- **Rollbacks could overwrite newer edits.** If the user edited a property again while a failing save was in flight, the rollback replaced their newer value. Newer edits are now kept, and inherit the last persisted value as their rollback target.
- **`__isSystemRollback` could stay set forever** if an assignment threw during a rollback, silently disabling every later save. It is now removed in a `finally` block.
- **Successful saves could re-trigger themselves.** The value written back after a save (handler results, upload results) was a plain assignment that reactive listeners saw as a user mutation, which could loop for object values. It now goes through the same system-write protection as rollbacks.
- **Asynchronous frameworks.** Engine writes are also recognised by property and value, so frameworks that notify one tick after the write no longer treat rollbacks as mutations.
- **`previousValue` was lost when a property started as `undefined`**, restoring an intermediate value instead of the original one.
- **File uploads:** a failed download (non-2xx `fetch`) is no longer uploaded as if it were the image; uploads from a `FileList` no longer replace the property with `{ url: undefined }` nor name the file `avatar.undefined` (the format now comes from the file name or MIME type); incompatible values report a clear error instead of a `TypeError`.
- **Failed saves left the record dirty.** The motor is now told to forget the values already `set()` through the new optional `revert()` method.
- **Hook errors were treated as save failures** (a throwing `preUpdate` rolled everything back, a throwing `preMutation` dropped the mutation). Hooks are now isolated: their errors are logged as warnings and never affect persistence.
- **Properties that returned to their original value** within one batch were reported as failed (`notUpdated`) and warned about. They are now skipped silently.
- **`PersistenceForm` did not validate its `target`**, although the docs called it mandatory, and reported success without persisting anything. It now throws a `TypeError` at creation time when `target` does not implement `set()` and `save()`.
- **`PersistenceReactive` with an invalid source** (an object without `set()`/`save()`) now fails the batch and rolls back; a missing source logs a warning instead of silently reporting success.
- **`PersistenceForm` with a `preMutation` hook saved nothing.** It read the previous value after awaiting the hook, when the framework had already applied the new one, so every change looked unchanged. The previous value is now read synchronously, before any hook runs.
- **Slow async `preMutation` hooks reordered edits.** Each edit was queued only after its hook resolved, so a slower hook on an earlier edit persisted a stale value after the newer one. Edits are now queued in the order they happen; hooks no longer delay queuing.
- `PersistenceForm` mixed the changes of nested objects into a single batch persisted through the last object; each mutated object now has its own queue.

### Added
- **Serialized saves:** the batches of a target never overlap; a batch waits for the previous save and merges the edits made meanwhile. This makes the "race conditions" claim of the README true.
- `PersistenceSetLogger(logger)` to route or silence logs.
- Optional `revert()` and `upload(blob, format, property)` methods on persistence targets.
- Optional fourth argument `delay` for `PersistenceReactive` (it was fixed at 2000 ms).
- `PersistenceReactive` returns the unsubscribe function returned by your `PersistenceReactiveSetFn` listener.
- Argument validation in `PersistenceReactiveSetFn`, `PersistenceFormSetFn`, `PersistenceInternalHandlerSet` and `PersistenceReactiveSetSource` (`TypeError`).
- Test suite (`npm test`, built-in `node:test`).
- Full TypeScript declarations: `PersistenceMotor`, `SaveIntent`, hook and handler interfaces, `PersistenceLogger`.

### Changed
- ⚠️ **Logging:** `info` logs are silent by default; warnings and errors still use `console`. Logs no longer include the values being saved (they used to print raw values, e.g. passwords, before handlers ran). Use `PersistenceSetLogger({ info: console.info })` to restore the previous verbosity (property names only).
- ⚠️ **`preUpdate`** is only fired when there is something to save, as documented ("right before calling `.save()`").
- ⚠️ **Node.js 18+** is now required (the engine relies on global `fetch`, and the test runner on `node:test`).
- ⚠️ **TypeScript:** `PersistenceReactive` no longer claims to return `Promise<void>`, and callbacks and sources are typed instead of `Function` / `any`. Code that relied on the loose types may need adjusting.
- Documentation: corrected the hook signatures (hooks receive `(saved, intents)` with `this` set to the object), documented the listener contract (notify *before* applying the value), the motor interface and the new APIs; removed claims the implementation did not meet.
- `index.js` is now hand-written ES module source instead of compiled output.

## [2.0.0]

- Previous release; no changelog was kept.
