# API reference

```js
import { DXObject, toRaw, isGhost } from 'dx-object-js';
```

## `DXObject(target?, options?)`

Returns a deeply observable, auto-vivifying proxy over `target` (a plain object or array, `{}` by default). The target is **not copied**: changes are made in it.

### Options

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `onMutation` | `(path, payload, parent, root) => void` | — | After every change. `payload` is the value, `{ method, args, result }` or `{ property, value }`. |
| `onUndefined` | `(path, parent, root) => any` | — | On reading a missing property. A value other than `undefined` replaces the ghost. |
| `onError` | `(message, context) => void` | `console.error` | Blocked operations and errors thrown by your callbacks. |
| `depth` | `number` | `10` | Longest path ghosts can create, from the root. Clamped to 1–100. |
| `skipUnchanged` | `boolean` | `false` | Skip `onMutation` when an assignment stores an `Object.is`-equal value. |
| `arrayMutators` | `string[]` | `[]` | More method names to report as mutations. |

## `toRaw(value)`

The object behind a proxy, without copying it. A ghost gives `undefined` (or, once something was written through it, the object it became). Other values are returned as they are.

## `isGhost(value)`

`true` for a stand-in of a property that doesn't exist. Ghosts are always truthy, so this is how to tell "missing" from "present".

## Guarantees

- Reading never creates anything.
- What you assign is stored without proxies, so `toRaw(data)` works with `structuredClone`.
- A path gives the same proxy for as long as it holds the same object. An object stored under two paths has one proxy per path: compare with `toRaw`.
- A variable that holds a ghost becomes the object the first change through it creates.
- Methods of class instances run on the raw instance, so private fields keep working.
