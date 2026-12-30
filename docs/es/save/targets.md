# Destinos de guardado

Un destino (el «motor») es el objeto que almacena los datos.

| Método | Obligatorio | Para qué |
| --- | --- | --- |
| `set(propiedad, valor)` | sí | Prepara un valor. Lo que devuelve se ignora. |
| `save()` | sí | Persiste lo preparado. Puede ser `async`. Debe lanzar un error (o rechazar) si falla. |
| `upload(blob, formato, propiedad)` | no | Sube los archivos de este destino, en lugar del manejador global. |
| `revert()` | no | Se llama tras un `save()` fallido para olvidar lo preparado. |

## Una API REST

<<< @/snippets/save/rest-target.js

<RunExample id="save/rest-target" />

## Por qué importa `revert()`

Si tu destino conserva lo preparado tras un `save()` fallido (como un objeto de Parse), el siguiente guardado enviaría otra vez el valor que falló, aunque la pantalla muestre el anterior. El motor no puede saberlo, así que sin `revert()` avisa una vez. Un `revert()` vacío vale si tu destino solo envía lo preparado desde el último guardado.

## Un destino por registro

Con una función (`target: (object) => …` o `PersistenceReactiveSetSource`), devuelve el mismo destino para el mismo registro. Los guardados de un destino nunca se solapan, así que una caché los mantiene en orden:

```js
const targets = new Map();

function targetFor(user) {
  if (!targets.has(user.id)) targets.set(user.id, restTarget(`/users/${user.id}`));
  return targets.get(user.id);
}
```

::: tip
Asegúrate de que `save()` tiene un tiempo límite. Un guardado que nunca termina bloquea los siguientes de ese destino y objeto.
:::
