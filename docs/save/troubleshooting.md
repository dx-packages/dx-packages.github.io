# Troubleshooting

## Nothing is saved

- Is the change reported? Put a `console.log` in your `SetFn` listener.
- Are you writing to the raw data instead of the form?
- Are you waiting enough? It saves after 2 s of quiet; try `await PersistenceFlush()`.

## `"title" already had the notified value, so there is nothing to save`

The engine was told after the value changed. Notify before applying it, or pass [`{ previousValue }`](/save/frameworks#when-you-only-hear-after-the-change).

## `initialize with PersistenceFormSetFn(fn)`

Call `PersistenceFormSetFn` (or `PersistenceReactiveSetFn`) before creating forms or watchers.

## `requires handlers.target implementing set() and save()`

The target is missing one of them, or isn't an object.

## `persistence save error: …` then `values NOT updated`

`save()` threw: the values were rolled back. The message is your error's.

## `the persistence source has no revert()`

Add `revert()` to your target, even an empty one. See [why](/save/targets#why-revert-matters).

## `different objects save "name" to the same persistence source`

Several records share one target. Give a [function that returns each record's target](/save/forms#several-records).

## `initialize with PersistenceInternalHandlerSet("Upload", fn)`

A property in `images` got a file and there is no upload handler.

## `File is incompatible for uploading.`

Assign a `Blob`, a `File`, `{ files }` or `{ format, webPath }`. An empty `Blob` doesn't count.

## A value is saved as `undefined`

Its handler didn't return it.

## A form used for one record after another saves into the wrong one

Create a form per record, or `await PersistenceFlush()` before switching.
