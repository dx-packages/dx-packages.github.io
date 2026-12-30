# $Settings y $Config

## `$Settings`: la global

Llámala para añadir claves; úsala como objeto para leerlas. Volver a llamarla añade claves **nuevas**; las que ya existen no se pueden cambiar.

<<< @/snippets/central/quick-start.js

<RunExample id="central/quick-start" />

## `$Config`: tus propias instancias

<<< @/snippets/central/config.js

<RunExample id="central/config" />

## Las llamadas son todo o nada

<<< @/snippets/central/atomic.js

<RunExample id="central/atomic" />

## Qué puedes guardar

- Objetos normales, arrays, funciones y valores primitivos. Se **copian** y se bloquean a cualquier profundidad.
- `Date`, `Map`, `Set`, `RegExp`, `Promise` e instancias de clase con métodos se rechazan: no se pueden bloquear por completo. Guarda un valor simple, o una función que devuelva la instancia: `{ db: () => db }`.
- Las funciones se congelan (también la original).
- Los arrays se bloquean por índice; `push`, `splice` o `sort` lanzan un error. Usa `map` o `filter` para derivar otros.

## Trabajar con los valores

- `{ ...$Settings }`, `Object.keys()`, `in` y `JSON.stringify()` funcionan.
- Los objetos anidados no tienen prototipo: usa `'clave' in objeto`, no `objeto.hasOwnProperty()`.
- `$Settings` y las configuraciones son funciones, así que `console.log($Settings)` imprime una función: cópiala con *spread*.
- `structuredClone`, `postMessage` e IndexedDB necesitan una copia: `JSON.parse(JSON.stringify($Settings))`.

## En las pruebas

No hay forma de reiniciar: es la idea. En las pruebas usa `$Config`, o ejecuta los archivos de prueba en procesos separados.
