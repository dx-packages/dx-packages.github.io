# Solución de problemas

## No se guarda nada

- ¿Llega el cambio? Pon un `console.log` en la suscripción de tu `SetFn`.
- ¿Estás escribiendo en los datos originales en vez de en el formulario?
- ¿Has esperado lo suficiente? Guarda tras 2 s de silencio; prueba `await PersistenceFlush()`.

## `"title" already had the notified value, so there is nothing to save`

El motor se enteró después de que cambiara el valor. Avisa antes de aplicarlo, o pasa [`{ previousValue }`](/es/save/frameworks#cuando-solo-te-enteras-despues-del-cambio).

## `initialize with PersistenceFormSetFn(fn)`

Llama a `PersistenceFormSetFn` (o `PersistenceReactiveSetFn`) antes de crear formularios o vigilancias.

## `requires handlers.target implementing set() and save()`

Al destino le falta uno de los dos, o no es un objeto.

## `persistence save error: …` y luego `values NOT updated`

`save()` lanzó un error: los valores se revirtieron. El mensaje es el de tu error.

## `the persistence source has no revert()`

Añade `revert()` a tu destino, aunque esté vacío. Mira [por qué](/es/save/targets#por-que-importa-revert).

## `different objects save "name" to the same persistence source`

Varios registros comparten destino. Pasa una [función que devuelva el destino de cada uno](/es/save/forms#varios-registros).

## `initialize with PersistenceInternalHandlerSet("Upload", fn)`

Una propiedad de `images` recibió un archivo y no hay manejador de subida.

## `File is incompatible for uploading.`

Asigna un `Blob`, un `File`, `{ files }` o `{ format, webPath }`. Un `Blob` vacío no cuenta.

## Un valor se guarda como `undefined`

Su manejador no lo devolvió.

## Un formulario usado para un registro tras otro guarda en el equivocado

Crea un formulario por registro, o haz `await PersistenceFlush()` antes de cambiar.
