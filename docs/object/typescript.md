# TypeScript

Pass the shape of your data and you get typed access to paths that don't exist yet, without `?.` or `!`.

<<< @/snippets/ts/object.ts

## The types

| Type | What it is |
| --- | --- |
| `Vivified<T>` | How the proxy reads: nested objects and arrays are always there; leaf values keep their type. |
| `DeepPartial<T>` | What the initial value may be: every nested property optional. |
| `DXObjectOptions<T>` | The options object. |
| `MethodMutationPayload`, `PropertyDeletionPayload` | The payload shapes. |

Without a type argument, `DXObject({})` is `Record<string, any>`.

::: details Details
- A property typed `X | null` stays `X | null`: `null` is a real value and is not vivified.
- Classes with private members keep their type.
- To replace a whole optional object or delete one, use the proxy as a `T`: `const data: Form = form`.
:::
