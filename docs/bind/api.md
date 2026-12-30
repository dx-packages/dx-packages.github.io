# API reference

```js
import {
  Bind,
  Registry,
  SetRegistry,
  EmptyRegistry,
} from 'dx-bind-js';
```

## `Registry(data, options?)` → registry

Merges namespaces into the registry. `silent: true` logs errors instead of throwing.

## `SetRegistry(data, options?)` → previous registry

Replaces the registry. `raw: true` uses `data` as it is, instead of a prototype-free copy.

## `EmptyRegistry()`

Clears the registry.

## `Bind(target, options?)` → target

Binds into `target` (or into what `upperMode` returns).

| Option | Default | |
| --- | --- | --- |
| `namespaces` | all | Which namespaces to bind. |
| `upperMode`, `middleMode`, `lowerMode` | — | [The pipeline](/bind/pipeline). |
| `silent` | `false` | Never throw: log, skip what failed, bind the rest. |
| `internalSilent` | `false` | Same, only for errors inside a namespace. |
| `symbol` | `true` | Bind namespaces with symbol keys. |
| `internalSymbol` | `true` | Bind properties with symbol keys. |
| `raw` | `false` | Skip the reserved-name protection. |

## Errors

The message names the namespace and property; the original error is in `error.cause`. Check `error.cause`, not `instanceof`.

## Reserved names

`__proto__`, `prototype` and `constructor` are never bound; for functions and classes, neither are `name`, `length`, `caller` and `arguments`.
