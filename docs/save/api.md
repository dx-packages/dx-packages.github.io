# API reference

```js
import {
  PersistenceForm,
  PersistenceFormSetFn,
  PersistenceReactive,
  PersistenceReactiveSetFn,
  PersistenceReactiveSetSource,
  PersistenceInternalHandlerSet,
  PersistenceFlush,
  PersistenceSetLogger,
} from 'dx-save-js';
```

## Forms

### `PersistenceFormSetFn(fn)`

`fn(callback)` is called once per `PersistenceForm()`. What it returns, `PersistenceForm()` returns.

`callback(property, value, object, root, options?)` — call it on every change, before applying it (or pass `{ previousValue }`). It returns a promise of `boolean`.

### `PersistenceForm(handlers, hooks?, delay?)`

| `handlers` key | Meaning |
| --- | --- |
| `target` (required) | A target, or `(object, root) => target \| null` (may be `async`). |
| `images` | `{ properties: string[] }`: properties that hold files. |
| any other | `(value, previousValue, intent) => valueToSave` for that property. |

Throws a `TypeError` if `target` is neither a function nor has `set()` and `save()`. `delay` is in ms (default 2000).

## Stores

### `PersistenceReactiveSetFn(fn)`

`fn(className, callback)` subscribes to every object of a class; call `callback.call(object, property, value, options?)`. It may return an unsubscribe function.

### `PersistenceReactiveSetSource(sources)`

`{ ClassName: target | (object) => target | null }`. Replaces all sources.

### `PersistenceReactive(className, handlers?, hooks?, delay?)`

Watches a class. Returns the unsubscribe function your listener returned.

## Hooks

`this` is the form (mutation hooks) or the object (update hooks).

| Hook | When | Arguments |
| --- | --- | --- |
| `preMutation` | A change arrives (forms only) | `(property, value, object, root)` |
| `postMutation` | After queuing it (forms only) | `(property, value, object, root)` |
| `preUpdate` | Right before `save()`, if there is something to save | `(toSave, notToSave)` |
| `updated` | Saved (or handled, for classes without a source) | `(saved, intents)` |
| `notUpdated` | Not saved and rolled back | `(failed, intents)` |

Each `intents[property]` has `value` (sent), `previousValue` and, for web images, `maskValue` (shown instead).

## Others

| Function | |
| --- | --- |
| `PersistenceFlush()` | Save everything waiting now. Resolves when done; never rejects. |
| `PersistenceInternalHandlerSet('Upload', fn)` | `fn(fileName, blob)` returns what to save for a file. |
| `PersistenceSetLogger(logger \| null)` | `{ info?, warn?, error? }`. Info is silent by default; `null` silences all. |
