# $Register and $Central

For apps made of modules or plugins that load in any order.

## First come, first served

`$Register` never throws on a repeated key: it keeps the first value. Nested objects are completed with new keys; lists are kept whole.

<<< @/snippets/central/register.js

<RunExample id="central/register" />

## `$Central()`

| Call | Returns |
| --- | --- |
| `$Central()` | A **live**, read-only view of the registry. |
| `$Central(object)` | A new immutable **snapshot** merging it with the registry. Your keys win; the object isn't modified. |
| `$Central(fn)` | The function itself, with the registry keys it lacks added to it. |

## Functions

<<< @/snippets/central/function.js

<RunExample id="central/function" />

A frozen function can't take new keys: `$Central()` throws a `TypeError` in that case.
