# ¿Qué librería necesito?

## Parte de lo que quieres hacer

| Quiero… | Usa | Lee |
| --- | --- | --- |
| Armar un objeto anidado desde campos o una API sin comprobar cada nivel | DX Object | [Autocreación](/es/object/auto-vivification) |
| Saber exactamente qué cambió, y dónde | DX Object | [Observar cambios](/es/object/observing) |
| Autoguardar un formulario mientras el usuario escribe | DX Save | [Primeros pasos](/es/save/getting-started) |
| Autoguardar cualquier registro de un almacén, sin formulario | DX Save | [Vigilar tus registros](/es/save/entities) |
| Deshacer en pantalla lo que el servidor rechaza | DX Save | [Errores y reversión](/es/save/rollback) |
| Subir los archivos de un formulario antes de guardarlo | DX Save | [Archivos e imágenes](/es/save/files) |
| Validar o vetar cambios en el estado compartido | DX Data | [El almacén DATAX](/es/data/datax) |
| Usar un mismo almacén desde Vue, React o Angular | DX Data | [Adaptadores](/es/data/adapters) |
| Impedir que la configuración cambie en ejecución | DX Central | [$Settings y $Config](/es/central/settings) |
| Que los plugins añadan ajustes sin pisar los del núcleo | DX Central | [$Register y $Central](/es/central/registry) |
| Dar a las clases sus servicios sin importarlos | DX Bind | [El registro](/es/bind/registry) |
| Cambiar servicios reales por mocks en las pruebas | DX Bind | [Recetas](/es/bind/recipes) |

## Cuándo no son la herramienta adecuada

Decir que no a tiempo te ahorra una migración.

- **DX Object** observa un objeto; no pinta nada. Si tu framework ya detecta cambios profundos (`reactive` de Vue, Svelte, MobX), solo necesitas DX Object para crear rutas anidadas y para enterarte de cada cambio con su ruta. Funcionan juntos: mira [la receta de Vue](/es/object/recipes#usarlo-con-vue).
- **DX Save** guarda ediciones mientras la aplicación está abierta. No es una cola sin conexión ni un motor de sincronización: una edición que falla se deshace, no se reintenta después.
- **DX Data** es un único almacén para toda la aplicación. En un servidor lo comparten todas las peticiones: no guardes ahí datos de un usuario.
- **DX Central** congela lo que guardas. Sirve para configuración y constantes compartidas, no para estado que cambia.
- **DX Bind** copia los valores registrados en tus objetos. Es pequeña a propósito: sin ámbitos, ciclos de vida ni decoradores. Si los necesitas, usa un contenedor de inyección de dependencias completo.

## Combinaciones que funcionan bien

- **DX Save + DX Data**: autoguarda cualquier objeto del almacén. [Cómo](/es/save/entities#con-dx-data)
- **DX Central + DX Bind**: inyecta la configuración donde se usa. [Cómo](/es/bind/recipes#inyectar-los-ajustes-de-dx-central)
- **Las librerías juntas**: [una pantalla de tareas, de principio a fin](/es/guide/full-app).
