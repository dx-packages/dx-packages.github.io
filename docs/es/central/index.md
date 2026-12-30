# DX Central

<LibraryHeader lib="central" />

La configuración debería escribirse una sola vez. DX Central bloquea en profundidad lo que guardas: leer es normal, y cualquier escritura lanza un error que nombra la propiedad.

<CentralDemo />

## Tres patrones

| Usa | Para |
| --- | --- |
| `$Settings` | La única configuración global de tu aplicación. |
| `$Config()` | Configuraciones independientes: por servidor, por cliente, por componente. |
| `$Register()` + `$Central()` | Un registro compartido al que aportan módulos y plugins; gana el primero que registra cada clave. |

## Inicio rápido

<<< @/snippets/central/quick-start.js

<RunExample id="central/quick-start" />

## Siguiente

- [$Settings y $Config](/es/central/settings)
- [$Register y $Central](/es/central/registry)
- [Recetas](/es/central/recipes)
