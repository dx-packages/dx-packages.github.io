# Por qué DX Packages

DX Packages reúne librerías JavaScript pequeñas. Cada una elimina una tarea repetitiva que aparece en casi cualquier aplicación:

| La tarea | Librería | En una línea |
| --- | --- | --- |
| `if (!data.user) data.user = {}` antes de cada escritura | [DX Object](/es/object/) | Escribe a cualquier profundidad; los niveles que faltan se crean solos. |
| Autoguardar esperando una pausa, en orden y deshaciendo lo que falla | [DX Save](/es/save/) | Asigna un valor; se guarda, o se revierte si no se puede. |
| Estado compartido que reacciona a los cambios, en cualquier framework | [DX Data](/es/data/) | Un almacén cuyas propiedades puedes vigilar, validar y vetar. |
| Configuración que alguien modifica en tiempo de ejecución | [DX Central](/es/central/) | Se escribe una vez y se lee en todas partes; cualquier otra escritura lanza un error. |
| Conectar servicios a clases y objetos | [DX Bind](/es/bind/) | Regístralos una vez, enlázalos donde haga falta y cámbialos en las pruebas. |

## Lo que tienen en común

- **Sin dependencias.** Instalar una instala un solo paquete.
- **ESM con declaraciones TypeScript.** `import` normal, con tree-shaking y tipos.
- **Independientes del framework.** Funcionan en JavaScript puro, Node.js, Vue, React, Angular y otros. Donde un framework necesita un pequeño adaptador, aquí lo tienes.
- **Los fallos se notan.** Una escritura bloqueada o un guardado que falla te dicen qué propiedad y por qué.

## Funcionan solas, y juntas

Puedes adoptar una sola sin saber nada de las demás. Si usas varias, encajan: DX Save puede vigilar DX Data, los ajustes de DX Central se pueden inyectar con DX Bind, y DX Object puede llevar un registro sin código extra. [El tutorial](/es/guide/full-app) construye una pantalla pequeña con las librerías trabajando juntas.

## Cómo leer esta documentación

Todas las librerías tienen la misma estructura: una **visión general** con una demo en vivo, **guías** con ejemplos de aplicaciones reales, la **referencia de la API** y **solución de problemas**.

Los ejemplos muestran su salida en comentarios:

```js
console.log('hola'); // → hola        (se imprime)
// ⚠ un aviso que imprimió la librería
// ✖ un error que imprimió la librería
```

Los ejemplos con botón **Ejecutar** corren en tu navegador con la librería real, y puedes editarlos en el [playground](/es/playground). Las pruebas de este sitio ejecutan cada uno y comparan lo que imprimen con esos comentarios. (Los comentarios del código están en inglés.)

## Siguiente

- [¿Qué librería necesito?](/es/guide/choosing)
- [Instalación y compatibilidad](/es/guide/installation)
