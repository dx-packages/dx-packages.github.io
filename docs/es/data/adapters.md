# Adaptadores de framework

Por defecto `DATAX.name` devuelve el valor. Con un adaptador, cada propiedad se envuelve en la primitiva de tu framework y `DATAX.name` devuelve su *getter*, así que la lees como `DATAX.name()`.

```js
DATAXReactivityAdapter(adapter); // una vez, antes de crear ninguna propiedad
```

## Escribir uno

`create(valorInicial)` devuelve `{ get, set, update }`:

- `get` es lo que devuelve `DATAX.name`. Se llama suelto, así que no puede depender de `this`.
- `update(fn)` recibe una función del valor actual. **Debe notificar aunque reciba el mismo objeto**, porque los objetos se cambian en su sitio.
- Conserva los objetos tal cual (sin envolverlos en profundidad).

Los cambios **dentro** de un objeto solo notifican si la propiedad está vigilada con `.on()`, aunque el manejador esté vacío. Reasignar la propiedad siempre notifica.

## Vue

<<< @/snippets/frameworks/datax-vue.js

Lee el valor final dentro de un `computed`: uno que devuelva el objeto interior obtiene el mismo objeto tras un cambio, así que no notifica.

## React

Un adaptador pequeño y un *hook* `useDatax()` sobre `useSyncExternalStore`:

<<< @/snippets/frameworks/datax-react.jsx

## Angular

Con *signals*, tal como lo publica el README de DX Data:

```ts
import { IDATAXReactivityAdapter, DATAXReactivityAdapter } from 'dx-data-js';
import { signal, WritableSignal } from '@angular/core';

export const AngularReactivityAdapter: IDATAXReactivityAdapter = {
    // Objects are changed in place, so the same object must always count as a change.
    options: { equal: function(a: any, b: any){ return Object.is(a, b) && (a === null || typeof a !== 'object'); } },
    create: function(initialValue){
        const sig: WritableSignal<any> = signal(initialValue, this.options);
        return {
            get: sig.asReadonly(),
            set: sig.set,
            update: sig.update
        };
    }
};

DATAXReactivityAdapter(AngularReactivityAdapter);
```

## Reglas

- Pon el adaptador al arrancar: las propiedades que ya existen conservan el que tenían.
- Da un valor a cada propiedad (aunque sea `null`) antes de leerla, o `DATAX.name()` lanzará un error.

## TypeScript

Declara tus propiedades una vez para tener autocompletado:

<<< @/snippets/ts/data.ts
