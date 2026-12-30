# Observar cambios

```js
DXObject(target, {
  onMutation: (path, payload, parent, root) => {},
});
```

`path` es un array de claves (`['user', 'address', 'city']`); `parent` es el proxy del objeto que cambió; `root` es el árbol completo.

## Qué es el payload

| Cambio | `payload` |
| --- | --- |
| Asignación | El nuevo valor |
| Método que muta | `{ method, args, result }` |
| `delete` | `{ property, value }` (el valor borrado) |

<<< @/snippets/object/payloads.js

<RunExample id="object/payloads" />

Los métodos que mutan son `push`, `pop`, `shift`, `unshift`, `splice`, `sort` y `reverse` en arrays; `set`, `delete` y `clear` en `Map`; `add`, `delete` y `clear` en `Set`; y los `set*` de `Date`. Añade los tuyos con `arrayMutators`.

## Maps, Sets y Dates

<<< @/snippets/object/collections.js

<RunExample id="object/collections" />

Los cambios en los valores que hay *dentro* de un `Map` o un `Set` no se observan: vuelve a guardarlos, o usa objetos normales.

## Ignorar escrituras que no cambian nada

```js
const form = DXObject({}, { skipUnchanged: true, onMutation: save });
form.name = 'Ana'; // se notifica
form.name = 'Ana'; // se omite
```

La comparación es con `Object.is`, así que asignar un objeto nuevo, aunque sea igual, sigue siendo un cambio.

## Decidir qué devuelven las lecturas que faltan

<<< @/snippets/object/on-undefined.js

<RunExample id="object/on-undefined" />

## Errores

Las operaciones bloqueadas no lanzan errores: se descartan y se comunican a `onError(mensaje, contexto)`, que por defecto es `console.error`. Si tu `onMutation` lanza un error, el cambio queda aplicado y el error también va a `onError`.

::: info ¿Quieres guardar esos cambios?
`onMutation` se ejecuta *después* del cambio y sin el valor anterior, así que no puede alimentar a [DX Save](/es/save/), que necesita enterarse antes. Usa DX Save con un proxy o con [DX Data](/es/save/entities#con-dx-data).
:::
