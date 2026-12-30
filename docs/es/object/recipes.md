# Recetas

## Campos de formulario a un objeto anidado

Convierte inputs como `name="address.city"` en el objeto que espera tu API. Los nombres vienen de la página, así que se rechazan las claves que llevan a prototipos.

<<< @/snippets/object/recipe-form.js

<RunExample id="object/recipe-form" />

## Agrupar filas en un informe

<<< @/snippets/object/recipe-report.js

<RunExample id="object/recipe-report" />

## Construir una consulta con filtros opcionales

<<< @/snippets/object/recipe-query.js

<RunExample id="object/recipe-query" />

## Saber qué cambios no se han guardado

<<< @/snippets/object/recipe-dirty.js

<RunExample id="object/recipe-dirty" />

## Deshacer

<<< @/snippets/object/recipe-undo.js

<RunExample id="object/recipe-undo" />

## Usarlo con Vue

Envuelve un objeto `reactive()`. Escribe a través de DX Object, que crea lo que falta, y lee del objeto de Vue, donde lo que falta es simplemente `undefined`.

<<< @/snippets/object/recipe-vue.js

Lo mismo en un componente:

<<< @/snippets/frameworks/CityField.vue

::: tip ¿Por qué leer de `state` y no de `form`?
En `form`, un valor que falta es un fantasma, y un fantasma cuenta como verdadero: `form.user.city ?? 'No city yet'` nunca mostraría el texto. Por lo mismo, no uses `v-model` con un valor que pueda faltar.
:::

MobX y Valtio funcionan igual: envuelve su objeto con `DXObject()`.
