# $Register y $Central

Para aplicaciones hechas de módulos o plugins que cargan en cualquier orden.

## El primero en llegar gana

`$Register` no lanza un error si se repite una clave: conserva el primer valor. Los objetos anidados se completan con claves nuevas; las listas se conservan enteras.

<<< @/snippets/central/register.js

<RunExample id="central/register" />

## `$Central()`

| Llamada | Devuelve |
| --- | --- |
| `$Central()` | Una vista **viva** y de solo lectura del registro. |
| `$Central(objeto)` | Una **copia** inmutable que lo combina con el registro. Tus claves ganan; el objeto no se modifica. |
| `$Central(fn)` | La propia función, con las claves del registro que le faltan añadidas. |

## Funciones

<<< @/snippets/central/function.js

<RunExample id="central/function" />

Una función congelada no admite claves nuevas: en ese caso `$Central()` lanza un `TypeError`.
