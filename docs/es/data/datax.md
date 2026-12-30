# El almacén DATAX

```js
import DATAX from 'dx-data-js'; // o: import { DATAX } from 'dx-data-js'
```

## Leer y escribir

```js
DATAX.user = { name: 'Ana' };    // crear
DATAX.user.name = 'Luis';        // cambiar
DATAX.count = 1;
DATAX.count = (n) => n + 1;      // una función actualiza el valor actual
delete DATAX.count;              // ahora es undefined
```

Una función asignada a una propiedad vacía (`null` / `undefined`), o a una que ya tiene una función, se guarda tal cual. Lee las propiedades por su nombre: `Object.keys(DATAX)` y `JSON.stringify(DATAX)` no las muestran.

## Interceptar cambios con `.on()`

El **manejador de escritura** se ejecuta antes de cada cambio dentro del objeto, a cualquier profundidad. Devuelve `false` para cancelarlo. El **manejador de lectura**, opcional, puede sustituir lo que se lee.

<<< @/snippets/data/intercept.js

<RunExample id="data/intercept" />

El manejador de escritura recibe `(propiedad, valor, proxy)`, con `this` apuntando al objeto real que cambia. Los métodos de array llegan como las escrituras que hacen (`push` escribe el índice y luego `length`), así que valida el elemento antes de añadirlo.

## Validar la sustitución del objeto entero

`DATAX.user = {...}` no ejecuta el manejador de escritura: pasa un **manejador de sustitución** como cuarto argumento.

<<< @/snippets/data/replace.js

<RunExample id="data/replace" />

## Parar con `.off()`

`DATAX.off('user')` devuelve el objeto normal. Cada propiedad tiene un interceptor a la vez: libéralo antes de poner otro.

## Qué se puede interceptar

- Objetos normales, arrays e instancias de clase. `Date`, `Map`, `Set`, `File` y nodos del DOM funcionan con normalidad, pero no se interceptan sus cambios internos.
- Lo que lees de una propiedad interceptada es un proxy: `DATAX.list.includes(item)` es `false` para el objeto que añadiste. Compara ids.
- `structuredClone`, `postMessage` e IndexedDB no aceptan proxies: pasa `JSON.parse(JSON.stringify(DATAX.user))`.
