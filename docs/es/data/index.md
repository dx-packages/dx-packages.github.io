# DX Data

<LibraryHeader lib="data" />

Estado compartido sin framework: asigna una propiedad y ya existe; vigílala y cada cambio dentro pasa por tu función, que puede vetarlo. Un adaptador convierte cada propiedad en la *signal* o *ref* de tu framework.

<DataDemo />

## Dos herramientas

| | `DATAX` | `DATA` |
| --- | --- | --- |
| Qué es | Un almacén proxy; cada propiedad es reactiva | Un objeto normal con *middleware* de lectura y escritura |
| Vigilar | `.on(nombre, set, get?, replace?)`: cada cambio **dentro** del objeto | `.on(nombre, set, get?)`: asignaciones de la propiedad |
| Varios interceptores | Uno por propiedad | Todos los que quieras |
| Adaptadores de framework | Sí | No |
| Ideal para | Objetos que quieres validar u observar en profundidad | Valores simples: limitar, formatear, mostrar en consola |

## Inicio rápido

<<< @/snippets/data/quick-start.js

<RunExample id="data/quick-start" />

## Siguiente

- [El almacén DATAX](/es/data/datax)
- [Adaptadores de framework](/es/data/adapters)
- [Recetas](/es/data/recipes)
