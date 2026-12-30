# Solución de problemas

## La pantalla no se actualiza cuando cambia algo por dentro

Con un adaptador, vigila la propiedad (`DATAX.on(nombre, () => {})`) para que los cambios internos notifiquen. En Vue, lee el valor final en tu `computed`.

## `"user" property is an object that can't be another type`

Mientras está interceptada, una propiedad solo admite objetos. Haz antes `DATAX.off('user')`.

## `Property "user" already on.`

Cada propiedad tiene un solo interceptor. Llama a `DATAX.off()` antes de `on()`.

## `Property "user" doesn't exist.`

`.on()` necesita que haya un valor: `DATAX.user = {...}`.

## `property isn't an object that can be intercepted`

`.on()` funciona con objetos normales, arrays e instancias de clase. Para valores simples usa [`DATA`](/es/data/data).

## `DATAX.name is not a function`

Sin adaptador, `DATAX.name` es el valor: no lo llames. Con adaptador, da un valor a la propiedad antes de leerla.

## `includes()` o `===` fallan con los elementos

De las propiedades interceptadas lees proxies. Compara ids.

## `DataCloneError` con `structuredClone`

Pasa `JSON.parse(JSON.stringify(valor))`.

## En el servidor aparecen datos de un usuario a otro

`DATAX` y `DATA` los comparte todo el proceso. No guardes ahí datos de una petición.
