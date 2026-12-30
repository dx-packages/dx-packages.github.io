# API reference

```js
import {
  $Settings,
  $Config,
  $Register,
  $Central,
} from 'dx-central-js';
```

| Call | Result |
| --- | --- |
| `$Settings(object)` | Adds new keys to the global configuration. Returns it. |
| `$Settings.key` | Reads a value (locked). |
| `$Settings.toJSON()` | A plain, top-level snapshot. |
| `$Config(object?)` | A new, independent configuration. Calling the result adds keys to it. |
| `$Register(object)` | Adds keys to the registry; existing ones are ignored. Chainable: `$Register(a)(b)`. |
| `$Central()` | Live, read-only view of the registry. |
| `$Central(object)` | Immutable snapshot: your object merged with the registry. |
| `$Central(fn)` | Adds the registry keys that `fn` lacks to the function and returns a locked view of it. |

## Sources accepted

A plain object, an array (its indexes are the keys), a function (its own properties) or another configuration. Anything else throws a `TypeError`. `$Settings()`, `$Config()` and `$Register()` without arguments store nothing; `$Central(null)` returns the live view.

## Always ignored

`__proto__`, `constructor`, `prototype` and a class's `Symbol.toStringTag`.
