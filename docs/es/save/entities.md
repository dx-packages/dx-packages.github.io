# Vigilar tus registros

Cuando tu aplicación ya guarda los registros en un almacén, no necesitas un formulario. Di a DX Save qué clases vigilar y cada objeto de esas clases se autoguarda, cada uno con su propia cola.

<<< @/snippets/save/entities.js

<RunExample id="save/entities" />

## Las tres llamadas

```js
// 1. ¿Cómo avisa tu almacén? Llama al callback con `this` = el objeto.
PersistenceReactiveSetFn((className, callback) => {
  const stop = myStore.on(className, function (property, value) {
    return callback.call(this, property, value);
  });
  return stop; // opcional: una función para dejar de escuchar
});

// 2. ¿Dónde se guarda cada clase? Todas a la vez: reemplaza las fuentes anteriores.
PersistenceReactiveSetSource({
  User: (user) => users.recordOf(user.id),
  Settings: settingsRecord, // un solo registro: no hace falta función
});

// 3. Vigila una clase.
const stop = PersistenceReactive('User', handlers, hooks, delay);
```

La función de origen recibe el objeto que cambió. Devuelve el mismo destino para el mismo registro (guárdalo en caché), `null` para saltarte el objeto, y nunca `undefined`: eso revierte la edición.

## Con DX Data

[DX Data](/es/data/) avisa de los cambios antes de aplicarlos, así que es un almacén listo para el motor:

<<< @/snippets/save/with-data.js

<RunExample id="save/with-data" />

- El objeto debe estar en `DATAX` **antes** de `PersistenceReactive()`.
- Reemplazar el objeto entero (`DATAX.settings = {...}`) no es una edición: cambia sus propiedades.
- Antes de reemplazarlo (para mostrar otro registro) o de dejar de vigilarlo, haz `await PersistenceFlush()`.
