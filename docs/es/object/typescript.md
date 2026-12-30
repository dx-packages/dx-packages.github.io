# TypeScript

Indica la forma de tus datos y tendrás acceso tipado a rutas que aún no existen, sin `?.` ni `!`.

<<< @/snippets/ts/object.ts

## Los tipos

| Tipo | Qué es |
| --- | --- |
| `Vivified<T>` | Cómo se lee el proxy: los objetos y arrays anidados siempre están; los valores finales conservan su tipo. |
| `DeepPartial<T>` | Lo que puede ser el valor inicial: cada propiedad anidada es opcional. |
| `DXObjectOptions<T>` | El objeto de opciones. |
| `MethodMutationPayload`, `PropertyDeletionPayload` | Las formas del payload. |

Sin argumento de tipo, `DXObject({})` es `Record<string, any>`.

::: details Detalles
- Una propiedad tipada `X | null` sigue siendo `X | null`: `null` es un valor real y no se autocrea.
- Las clases con miembros privados conservan su tipo.
- Para reemplazar o borrar un objeto opcional entero, usa el proxy como `T`: `const data: Form = form`.
:::
