# Referencia de la API

```js
import {
  PersistenceForm,
  PersistenceFormSetFn,
  PersistenceReactive,
  PersistenceReactiveSetFn,
  PersistenceReactiveSetSource,
  PersistenceInternalHandlerSet,
  PersistenceFlush,
  PersistenceSetLogger,
} from 'dx-save-js';
```

## Formularios

### `PersistenceFormSetFn(fn)`

`fn(callback)` se llama una vez por cada `PersistenceForm()`. Lo que devuelva, lo devuelve `PersistenceForm()`.

`callback(property, value, object, root, options?)`: llámalo en cada cambio, antes de aplicarlo (o pasa `{ previousValue }`). Devuelve una promesa con un `boolean`.

### `PersistenceForm(handlers, hooks?, delay?)`

| Clave de `handlers` | Significado |
| --- | --- |
| `target` (obligatorio) | Un destino, o `(object, root) => destino \| null` (puede ser `async`). |
| `images` | `{ properties: string[] }`: propiedades que contienen archivos. |
| cualquier otra | `(value, previousValue, intent) => valorAGuardar` para esa propiedad. |

Lanza `TypeError` si `target` no es una función ni tiene `set()` y `save()`. `delay` en ms (2000 por defecto).

## Almacenes

### `PersistenceReactiveSetFn(fn)`

`fn(className, callback)` se suscribe a todos los objetos de una clase; llama a `callback.call(objeto, propiedad, valor, opciones?)`. Puede devolver una función para dejar de escuchar.

### `PersistenceReactiveSetSource(fuentes)`

`{ NombreDeClase: destino | (objeto) => destino | null }`. Reemplaza todas las fuentes.

### `PersistenceReactive(className, handlers?, hooks?, delay?)`

Vigila una clase. Devuelve la función de baja que haya devuelto tu suscripción.

## Hooks

`this` es el formulario (hooks de mutación) o el objeto (hooks de guardado).

| Hook | Cuándo | Argumentos |
| --- | --- | --- |
| `preMutation` | Llega un cambio (solo formularios) | `(property, value, object, root)` |
| `postMutation` | Tras encolarlo (solo formularios) | `(property, value, object, root)` |
| `preUpdate` | Justo antes de `save()`, si hay algo que guardar | `(toSave, notToSave)` |
| `updated` | Guardado (o procesado, en clases sin fuente) | `(saved, intents)` |
| `notUpdated` | No guardado y revertido | `(failed, intents)` |

Cada `intents[propiedad]` tiene `value` (lo enviado), `previousValue` y, en imágenes web, `maskValue` (lo que se muestra).

## Otras

| Función | |
| --- | --- |
| `PersistenceFlush()` | Guarda ya todo lo pendiente. Se resuelve al terminar; nunca rechaza. |
| `PersistenceInternalHandlerSet('Upload', fn)` | `fn(fileName, blob)` devuelve lo que se guarda por un archivo. |
| `PersistenceSetLogger(logger \| null)` | `{ info?, warn?, error? }`. `info` es silencioso por defecto; `null` silencia todo. |
