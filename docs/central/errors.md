# Error messages

Every blocked operation throws at once. These are the messages:

<<< @/snippets/central/errors.js

<RunExample id="central/errors" />

| Message | Cause | Fix |
| --- | --- | --- |
| `Cannot reassign "timeout"` | Assigning or re-adding an existing key. | Initialize values once. A call shows the full path: `"api"."timeout"`. |
| `Set with Config({ "retries": 3 })` | Adding a key with `=`, at any depth, or mutating a list. | Call it: `config({ retries: 3 })`. |
| `Can't delete "api"` | `delete`. | Not supported. |
| `Cannot change prototype of …` | `Object.setPrototypeOf`. | Not supported. |
| `Cannot prevent extensions of …` | `Object.freeze` on a configuration. | Not needed: it's already locked. |
| `Unsupported value type "[object Date]" at "…"` | A value that can't be deep-locked. | Store a plain value (ISO string, timestamp). |
| `Unsupported value type "Db" at "db": only own properties…` | A class instance with methods or accessors. | Store its data, or `() => db`. |
| `Central cannot add "x" to a function that is not extensible…` | `$Central(fn)` with a frozen function. | Pass it before freezing it, or pass `{ run: fn }`. |
| `Config expects an object, received "[object Undefined]"` | A source that has no keys. | Check it; for optional sources use `source \|\| {}`. |

`Config` in the messages is the name of the function you called: `Settings`, `Config`, `Register` or `Central`.
