# Vue, React y más

El motor solo necesita enterarse de cada cambio **antes** de que se aplique, y escribir valores con `objeto[propiedad] = valor`. Un pequeño `PersistenceFormSetFn` lo consigue en cualquier framework.

## Vue

<<< @/snippets/frameworks/AutosaveForm.vue

El motor recibe el proxy sobre el objeto reactivo, así que una reversión vuelve a pintar el input.

## React

El estado de React se reemplaza, no se muta, así que guarda los valores en un almacén pequeño y suscríbete a él:

<<< @/snippets/frameworks/AutosaveForm.jsx

Llama a `PersistenceFormSetFn` una sola vez, fuera de los componentes.

## DX Data

Si tu almacén es [DX Data](/es/data/), [vigila sus propiedades directamente](/es/save/entities#con-dx-data). Funciona con cualquier [adaptador de DATAX](/es/data/adapters).

## Cuando solo te enteras después del cambio

Los *watchers* y eventos suelen ejecutarse con el valor ya puesto. Pasa el valor anterior como último argumento, o el motor tomará el nuevo por el antiguo y no habrá nada que guardar ni deshacer:

<<< @/snippets/save/notify-after.js

<RunExample id="save/notify-after" />

Lo mismo vale para `PersistenceReactive`: `callback.call(object, property, value, { previousValue })`.

## Almacenes en los que no se escribe con `=`

Si `objeto[propiedad] = valor` no actualiza tu almacén (los *stores* de Solid, por ejemplo), dale al motor un objeto cuyo *setter* aplique los cambios a la manera del almacén.
