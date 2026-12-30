# Mensajes de error

Toda operación bloqueada lanza un error en el momento. Estos son los mensajes:

<<< @/snippets/central/errors.js

<RunExample id="central/errors" />

| Mensaje | Causa | Solución |
| --- | --- | --- |
| `Cannot reassign "timeout"` | Asignar o volver a añadir una clave que existe. | Inicializa una sola vez. En una llamada se ve la ruta completa: `"api"."timeout"`. |
| `Set with Config({ "retries": 3 })` | Añadir una clave con `=`, a cualquier nivel, o mutar una lista. | Llámala: `config({ retries: 3 })`. |
| `Can't delete "api"` | `delete`. | No se admite. |
| `Cannot change prototype of …` | `Object.setPrototypeOf`. | No se admite. |
| `Cannot prevent extensions of …` | `Object.freeze` sobre una configuración. | No hace falta: ya está bloqueada. |
| `Unsupported value type "[object Date]" at "…"` | Un valor que no se puede bloquear en profundidad. | Guarda un valor simple (cadena ISO, marca de tiempo). |
| `Unsupported value type "Db" at "db": only own properties…` | Una instancia de clase con métodos o accesores. | Guarda sus datos, o `() => db`. |
| `Central cannot add "x" to a function that is not extensible…` | `$Central(fn)` con una función congelada. | Pásala antes de congelarla, o pasa `{ run: fn }`. |
| `Config expects an object, received "[object Undefined]"` | Un origen sin claves. | Revísalo; para orígenes opcionales usa `source \|\| {}`. |

`Config` en los mensajes es el nombre de la función que llamaste: `Settings`, `Config`, `Register` o `Central`.
