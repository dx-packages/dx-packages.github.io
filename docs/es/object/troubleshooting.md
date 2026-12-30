# Solución de problemas

## Mi valor por defecto no se usa nunca

Un fantasma es un objeto: es verdadero y no es `undefined`. Desenvuélvelo antes:

```js
const theme = toRaw(settings.theme) ?? 'light';
```

## Un contador da `NaN`

```js
stats.visits = (stats.visits || 0) + 1;       // ✗ NaN la primera vez
stats.visits = (toRaw(stats.visits) ?? 0) + 1; // ✓
```

## `list.map is not a function`

La lista todavía no existe. Cópiala con *spread* (`[...data.list].map(…)`) o créala antes (`data.list = []`).

## Mis ids numéricos crearon un array

Una clave numérica sobre un objeto que no existe crea un array. Crea antes el objeto: `data.users = {}` y después `data.users[1042].name = 'Ana'`.

## Los cambios a través de una variable no se notifican

Si la variable guarda el resultado de `filter`, `map` o un *spread*, después de asignarlo es un objeto normal. Vuelve a leerlo desde el árbol: `data.items[0]`.

## `maxDepth (10) exceeded — write blocked`

La ruta es más larga que `depth`. Súbelo: `DXObject({}, { depth: 20 })`.

## `Prototype Pollution blocked at key: "constructor"`

Una ruta usó `__proto__`, `constructor` o `prototype`. No se pueden usar como claves.

## `onMutation skipped` por un objeto que ya no está en el árbol

Escribiste a través de una referencia cuyo objeto se reemplazó o se borró. Vuelve a leerlo desde la raíz.

## `RangeError: Maximum call stack size exceeded` con Vue

Las versiones anteriores a la 6.1.0 no se podían combinar con `reactive()`, `ref()` ni `toRaw()` de Vue. Actualiza `dx-object-js` y sigue [la receta de Vue](/es/object/recipes#usarlo-con-vue).

## `structuredClone` lanza `DataCloneError`

Los proxies no se pueden clonar. Pasa `toRaw(data)`.

## Una propiedad llamada `then` o `__algo` no se autocrea

Las promesas, los frameworks y las herramientas de pruebas leen ciertos nombres para saber qué es un valor, así que son `undefined` cuando faltan. [Estos son los nombres](/es/object/auto-vivification#limites-de-la-autocreacion). Asigna primero el objeto: `data.__meta = {}`.
