# Errores y reversión

La pantalla cambia al instante (interfaz optimista). Si el guardado falla, el motor devuelve el valor anterior, llama a `revert()` y te avisa en `notUpdated`.

<<< @/snippets/save/rollback.js

<RunExample id="save/rollback" />

## Escribir mientras guarda

La reversión de un cambio antiguo nunca pisa uno más nuevo. Si el nuevo también falla, la pantalla vuelve al último valor que de verdad se guardó.

<<< @/snippets/save/race.js

<RunExample id="save/race" />

## Qué falla y cómo

| Qué pasa | Resultado |
| --- | --- |
| Un manejador lanza un error | Se revierte esa propiedad; las demás se guardan. |
| `set()` o `upload()` lanzan un error | Igual. |
| `save()` lanza un error | Se revierte todo el lote y se ejecuta `revert()`. |
| La función de destino devuelve `undefined` o lanza un error | Se revierte la edición. |
| La función de destino devuelve `null` | No se guarda nada y la pantalla conserva el valor. |

Los registros (logs) contienen nombres de propiedades y mensajes de error, nunca los valores.

## Reintentar

`intents[propiedad].value` en `notUpdated` es lo que se envió (ya procesado por su manejador). Para reintentar, asigna lo que escribió el usuario, no ese valor, o se procesaría dos veces.

## Antes de cerrar la página

```js
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') PersistenceFlush();
});
```

`PersistenceFlush()` guarda todo lo pendiente y se resuelve al terminar. Nunca rechaza. Los navegadores pueden cancelar peticiones al cerrar la página: usa `fetch(url, { keepalive: true })`. No hagas `await` de él dentro de un manejador, de `save()` ni de la función de destino.

## Listas

Una lista que tu framework vigila elemento a elemento se revierte elemento a elemento: los añadidos se quitan y los quitados vuelven. Su destino recibe cada elemento por índice (`set('2', item)`, `set('2', undefined)` si se quita, y `set('length', n)` cuando hace falta). Hay un caso que no se puede deshacer: un elemento cuyo guardado falló cuando después se añadió y guardó otro; el motor registra un error.

## Si tu código necesita saber que fue una reversión

Mientras el motor escribe, el objeto tiene la marca no enumerable `__isSystemRollback`, para que tus propios listeners puedan ignorar esas escrituras. El motor ya las ignora.
