# Formularios con autoguardado

`PersistenceForm(handlers, hooks, delay)` une un formulario a un destino (o a [varios registros](#varios-registros)).

## Formatear y validar

El manejador de una propiedad recibe `(valor, valorAnterior, intent)` y **lo que devuelve es lo que se guarda**. Devuelve el valor aunque solo lo compruebes. Lanza un error para rechazar la edición.

<<< @/snippets/save/handlers.js

<RunExample id="save/handlers" />

Los manejadores pueden ser `async` (por ejemplo, para comprobar un nombre de usuario en el servidor).

## Mostrar el estado

Los *hooks* solo observan: lo que devuelven se ignora y sus errores van al registro.

<<< @/snippets/save/recipe-status.js

<RunExample id="save/recipe-status" />

## Objetos y listas anidados

Un objeto anidado es un objeto propio: con un solo destino, `form.address.city = 'Cusco'` llamaría a `set('city', …)`, sin mencionar `address`. Para guardar el campo entero, asígnalo:

<<< @/snippets/save/nested.js

<RunExample id="save/nested" />

Si tu framework también avisa de los cambios dentro de objetos y listas, se guardan como objetos aparte; [las listas se revierten elemento a elemento](/es/save/rollback#listas).

## Varios registros

`set()` y `save()` no dicen qué objeto cambió. Cuando un formulario edita más de un registro, pasa una **función** como `target`:

```js
PersistenceForm({
  target: (object, root) => (object === root ? ownerRecord : petRecord),
});
```

- Devuelve **el mismo** destino para el mismo registro.
- Devuelve `null` para los objetos que no se guardan.
- Se llama cuando empieza el guardado, así que debe depender solo de lo que recibe.

Si una vista se reutiliza para un registro tras otro, crea un formulario por registro, o haz `await PersistenceFlush()` antes de cambiar.
