# Solución de problemas

## Los errores nombran lo que falló

<<< @/snippets/bind/errors.js

<RunExample id="bind/errors" />

## `"x" Unknown or undefined namespace source`

Pediste en `namespaces` un espacio que no está registrado, o que no es un objeto, función o clase.

## Falta `name` o `length`

Se omiten cuando el espacio de nombres es una función, y las configuraciones de DX Central lo son. Registra una copia: `Registry({ config: { ...$Settings } })`.

## Una propiedad enlazada es `undefined` en una subclase de TypeScript

Un campo normal (`service!: …`) se crea después de que el constructor padre lo haya enlazado, y lo pisa. Usa `declare service: …`.

## Mi envoltorio de `middleMode` se ignora

En espacios de objetos normales, las claves registradas se escriben sobre el contenedor. Envuelve los valores con `lowerMode`.

## El mismo objeto está en dos sitios y los cambios no se propagan

`Bind` copia los valores en cada destino. Enlaza el propio objeto registrado con `middleMode: (source) => source`.
