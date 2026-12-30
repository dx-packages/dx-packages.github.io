# DX Data

<LibraryHeader lib="data" />

Shared state without a framework: assign a property and it exists; watch it and every change inside goes through your function, which can veto it. An adapter turns each property into your framework's signal or ref.

<DataDemo />

## Two tools

| | `DATAX` | `DATA` |
| --- | --- | --- |
| What it is | A proxy store; every property is reactive | A plain object with get/set middleware |
| Watch | `.on(name, set, get?, replace?)`: every change **inside** the object | `.on(name, set, get?)`: assignments of the property |
| Stacking | One interceptor per property | As many as you like |
| Framework adapters | Yes | No |
| Good for | Objects you want to validate or observe deeply | Simple values: clamp, format, log |

## Quick start

<<< @/snippets/data/quick-start.js

<RunExample id="data/quick-start" />

## Next

- [DATAX store](/data/datax)
- [Framework adapters](/data/adapters)
- [Recipes](/data/recipes)
