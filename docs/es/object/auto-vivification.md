# Autocreación y fantasmas

**Autocreación** (*auto-vivification*) significa que un nivel que falta cobra vida en cuanto escribes a través de él. **Leer nunca crea nada**: mientras no haya una escritura, lo que tienes es un *fantasma*.

## Un fantasma es un sustituto, no un valor

<<< @/snippets/object/ghosts.js

<RunExample id="object/ghosts" />

| Quieres… | Escribe | No escribas |
| --- | --- | --- |
| Usar un valor por defecto | `toRaw(x.theme) ?? 'light'` | `x.theme ?? 'light'` (un fantasma no es `undefined`) |
| Saber si falta | `isGhost(x.theme)` o `'theme' in x` | `if (x.theme)` (los fantasmas son verdaderos) |
| Contar desde cero | `(toRaw(x.total) ?? 0) + 1` | `(x.total \|\| 0) + 1` (da `NaN`) |

## Un fantasma en una variable

<<< @/snippets/object/held-ghost.js

<RunExample id="object/held-ghost" />

Si después esa ruta se reemplaza o se borra, la variable conserva el objeto antiguo. Escribir a través de ella se notifica a `onError` y no reconstruye la ruta: vuelve a leerla desde el árbol.

## Arrays

<<< @/snippets/object/arrays.js

<RunExample id="object/arrays" />

- `push`, `unshift` y `splice` sobre una ruta que no existe crean el array, pero solo si acaba teniendo algo.
- `pop` y `shift` sobre una ruta que no existe no hacen nada.
- Los métodos que solo leen (`map`, `filter`, `length`…) no están disponibles en un array que no existe. Usa `[...data.list]` o créalo primero.

## Lo que guardas pierde sus proxies

<<< @/snippets/object/stored.js

<RunExample id="object/stored" />

## Límites de la autocreación

- `null` y `undefined` son valores reales y no se autocrean: tras `data.a = null`, escribir `data.a.b` lanza un error, como en JavaScript normal.
- Las claves que faltan y empiezan por `__`, `$$` o `@@`, o se llaman `then`, `toJSON`, `asymmetricMatch` o `nodeType`, se leen como `undefined`. Las promesas, JSON, los frameworks y las herramientas de pruebas usan esos nombres para saber qué es un valor. Asigna primero el objeto: `data.__meta = {}`.
- `__proto__`, `constructor` y `prototype` nunca se autocrean. Mira [seguridad y límites](/es/object/security).
- Las rutas tienen como máximo `depth` niveles (10 por defecto).
