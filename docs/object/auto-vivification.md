# Auto-vivification and ghosts

**Auto-vivification** means a missing level comes to life the moment you write through it. **Reading never creates anything**: until a write happens, you hold a *ghost*.

## Ghosts are stand-ins, not values

<<< @/snippets/object/ghosts.js

<RunExample id="object/ghosts" />

| You want to… | Write | Not |
| --- | --- | --- |
| Use a default | `toRaw(x.theme) ?? 'light'` | `x.theme ?? 'light'` (a ghost is not `undefined`) |
| Ask "is it missing?" | `isGhost(x.theme)` or `'theme' in x` | `if (x.theme)` (ghosts are truthy) |
| Count from zero | `(toRaw(x.total) ?? 0) + 1` | `(x.total \|\| 0) + 1` (gives `NaN`) |

## A ghost in a variable

<<< @/snippets/object/held-ghost.js

<RunExample id="object/held-ghost" />

If the path is later replaced or removed, the variable keeps the old object. Writing through it is reported to `onError` and does not rebuild the path: read it from the tree again.

## Arrays

<<< @/snippets/object/arrays.js

<RunExample id="object/arrays" />

- `push`, `unshift` and `splice` on a missing path create an array, but only if something ends up in it.
- `pop` and `shift` on a missing path do nothing.
- Methods that only read (`map`, `filter`, `length`…) are not available on a missing array. Use `[...data.list]`, or create it first.

## What you store loses its proxies

<<< @/snippets/object/stored.js

<RunExample id="object/stored" />

## Limits of vivification

- `null` and `undefined` values are real values and are not vivified: after `data.a = null`, writing `data.a.b` throws, as in plain JavaScript.
- Missing keys that start with `__`, `$$` or `@@`, or are called `then`, `toJSON`, `asymmetricMatch` or `nodeType`, read as `undefined`. Promises, JSON, frameworks and test runners use those names to find out what a value is. Assign the object first: `data.__meta = {}`.
- `__proto__`, `constructor` and `prototype` are never vivified. See [safety and limits](/object/security).
- Paths are limited to `depth` levels (10 by default).
