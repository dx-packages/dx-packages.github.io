# El registro

Un registro para toda la aplicación, hecho de **espacios de nombres** (`service`, `config`, `utils`…), cada uno con sus dependencias.

<<< @/snippets/bind/registry.js

<RunExample id="bind/registry" />

| Función | |
| --- | --- |
| `Registry(datos)` | Añade espacios. Uno que ya existe y es un objeto normal se **fusiona** en otro nuevo; si no, se reemplaza. |
| `SetRegistry(datos)` | Lo reemplaza todo y devuelve el registro anterior. |
| `EmptyRegistry()` | Lo vacía. |

Los objetos registrados nunca se modifican: al fusionar se hacen copias.

## Una instancia de clase como espacio de nombres

<<< @/snippets/bind/class-instance.js

<RunExample id="bind/class-instance" />

::: tip En un servidor
El registro lo comparten todas las peticiones. No registres datos de un usuario.
:::
