# The registry

One registry for the whole application, made of **namespaces** (`service`, `config`, `utils`…), each with its dependencies.

<<< @/snippets/bind/registry.js

<RunExample id="bind/registry" />

| Function | |
| --- | --- |
| `Registry(data)` | Adds namespaces. A namespace that exists and is a plain object is **merged** into a new one; otherwise it is replaced. |
| `SetRegistry(data)` | Replaces everything and returns the previous registry. |
| `EmptyRegistry()` | Clears it. |

Registered objects are never modified: merging makes copies.

## A class instance as a namespace

<<< @/snippets/bind/class-instance.js

<RunExample id="bind/class-instance" />

::: tip On a server
The registry is shared by every request. Don't register per-user data in it.
:::
