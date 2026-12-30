# DX Object

<LibraryHeader lib="object" />

Escribir en datos anidados obliga a comprobar antes cada nivel. DX Object envuelve tu objeto en un proxy que crea los niveles que faltan y te avisa de cada cambio.

::: code-group

```js [Sin ella]
report[country] ??= {};
report[country][month] ??= { orders: [] };
report[country][month].orders.push(total);
```

```js [Con ella]
const report = DXObject({});
report[country][month].orders.push(total);
```

:::

Pruébalo: escribe una ruta y mira lo que se crea.

<GhostDemo />

## Inicio rápido

<<< @/snippets/object/quick-start.js

<RunExample id="object/quick-start" />

## Cuándo usarla

- Armar objetos a partir de datos de entrada: campos de formulario, consultas, informes, importaciones.
- Saber exactamente qué cambió, a cualquier profundidad: registro de cambios, deshacer, «cambios sin guardar».
- Leer datos cuya forma no controlas sin cadenas de `?.`.

No es una librería de interfaz ni de estado: observa y completa un objeto, que sigue siendo un objeto normal.

## Siguiente

- [Primeros pasos](/es/object/getting-started)
- [Autocreación y fantasmas](/es/object/auto-vivification), el único concepto que hay que entender
- [Recetas](/es/object/recipes)
