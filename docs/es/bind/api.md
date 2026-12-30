# Referencia de la API

```js
import {
  Bind,
  Registry,
  SetRegistry,
  EmptyRegistry,
} from 'dx-bind-js';
```

## `Registry(datos, opciones?)` → registro

Fusiona espacios de nombres en el registro. Con `silent: true` muestra los errores en la consola en vez de lanzarlos.

## `SetRegistry(datos, opciones?)` → registro anterior

Reemplaza el registro. Con `raw: true` usa `datos` tal cual, en vez de una copia sin prototipo.

## `EmptyRegistry()`

Vacía el registro.

## `Bind(destino, opciones?)` → destino

Enlaza en `destino` (o en lo que devuelva `upperMode`).

| Opción | Por defecto | |
| --- | --- | --- |
| `namespaces` | todos | Qué espacios enlazar. |
| `upperMode`, `middleMode`, `lowerMode` | — | [La cadena](/es/bind/pipeline). |
| `silent` | `false` | No lanzar nunca errores: mostrarlos en la consola, saltar lo que falle y enlazar el resto. |
| `internalSilent` | `false` | Igual, solo para errores dentro de un espacio. |
| `symbol` | `true` | Enlazar espacios con claves `symbol`. |
| `internalSymbol` | `true` | Enlazar propiedades con claves `symbol`. |
| `raw` | `false` | Saltarse la protección de nombres reservados. |

## Errores

El mensaje nombra el espacio y la propiedad; el error original está en `error.cause`. Comprueba `error.cause`, no `instanceof`.

## Nombres reservados

`__proto__`, `prototype` y `constructor` nunca se enlazan; en funciones y clases, tampoco `name`, `length`, `caller` ni `arguments`.
