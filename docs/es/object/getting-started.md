# Primeros pasos

## Instalar

```bash
npm install dx-object-js
```

## 1. Envuelve un objeto

```js
import { DXObject } from 'dx-object-js';

const data = DXObject(); // o DXObject(objetoExistente, opciones)
```

El objeto que pasas **no se copia**: los cambios se hacen en él.

## 2. Escribe donde quieras

```js
data.user.profile.name = 'Ana';   // crea user y profile
data.user.tags.push('admin');     // crea el array
data.items[0].sku = 'A-1';        // una clave numérica crea un array
```

## 3. Reacciona a los cambios

`onMutation` se ejecuta después de cada cambio, con la ruta como array:

<<< @/snippets/object/quick-start.js{3-5}

## 4. Lee sin miedo

Leer algo que no existe devuelve un **fantasma** (*ghost*): un sustituto que puedes seguir leyendo o sobre el que puedes escribir. No es `undefined`, así que para valores por defecto usa `toRaw()`:

<<< @/snippets/object/ghosts.js

<RunExample id="object/ghosts" />

## 5. Recupera el objeto normal

```js
import { toRaw } from 'dx-object-js';

const plain = toRaw(data); // el objeto original, sin proxies
await fetch('/api', { method: 'POST', body: JSON.stringify(plain) });
```

`JSON.stringify(data)` también funciona: los proxies se serializan como el objeto que envuelven. `structuredClone` y `postMessage` no aceptan proxies: pásales `toRaw(data)`.

## Opciones de un vistazo

| Opción | Qué hace | Por defecto |
| --- | --- | --- |
| `onMutation` | Se llama después de cada cambio | — |
| `onUndefined` | Decide qué se lee de una propiedad que no existe | un fantasma |
| `onError` | Se llama cuando algo se bloquea o un callback lanza un error | `console.error` |
| `depth` | Ruta más larga que pueden crear los fantasmas | `10` |
| `skipUnchanged` | No avisar al asignar el mismo valor | `false` |
| `arrayMutators` | Más nombres de método a notificar, p. ej. `['fill']` | `[]` |

Todas están en la [referencia de la API](/es/object/api).
