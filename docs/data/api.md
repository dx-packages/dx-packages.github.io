# API reference

```js
import DATAX, {
  DATA,
  DATAXReactivityAdapter,
  VanillaReactivityAdapter,
} from 'dx-data-js';
```

## `DATAX`

| | |
| --- | --- |
| `DATAX.name = value` | Create or set. A function updates the current value. |
| `DATAX.name` | The value; with an adapter, its `get`. |
| `delete DATAX.name` | Sets it to `undefined` (not while intercepted). |
| `DATAX.on(name, set, get?, replace?)` | Intercept an existing object. |
| `DATAX.off(name)` | Stop intercepting. |

- `set(subProperty, value, proxy)`: return `false` to cancel. `delete` arrives as a set to `undefined`.
- `get(subProperty)`: return a replacement, or `undefined` to keep the value.
- `replace(value, previousValue)`: the whole object is being assigned; return `false` to cancel.

## `DATA`

| | |
| --- | --- |
| `DATA.on(name, set?, get?)` | Add interceptors; returns `{ off() }`. |
| `DATA.off(name)` | Remove the property and its interceptors. |

`set(value)` and `get(value)` return a replacement, or `undefined` to keep the value.

## Adapters

| | |
| --- | --- |
| `DATAXReactivityAdapter(adapter)` | Use `adapter.create(value) → { get, set, update }` for new properties. |
| `VanillaReactivityAdapter` | The default: values as they are. |
