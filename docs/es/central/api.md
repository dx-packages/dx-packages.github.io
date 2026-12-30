# Referencia de la API

```js
import {
  $Settings,
  $Config,
  $Register,
  $Central,
} from 'dx-central-js';
```

| Llamada | Resultado |
| --- | --- |
| `$Settings(objeto)` | Añade claves nuevas a la configuración global. La devuelve. |
| `$Settings.clave` | Lee un valor (bloqueado). |
| `$Settings.toJSON()` | Una copia simple del primer nivel. |
| `$Config(objeto?)` | Una configuración nueva e independiente. Llamar al resultado le añade claves. |
| `$Register(objeto)` | Añade claves al registro; las que existen se ignoran. Encadenable: `$Register(a)(b)`. |
| `$Central()` | Vista viva y de solo lectura del registro. |
| `$Central(objeto)` | Copia inmutable: tu objeto combinado con el registro. |
| `$Central(fn)` | Añade a la función las claves del registro que le faltan y devuelve una vista bloqueada. |

## Orígenes aceptados

Un objeto normal, un array (sus índices son las claves), una función (sus propiedades) u otra configuración. Cualquier otra cosa lanza `TypeError`. `$Settings()`, `$Config()` y `$Register()` sin argumentos no guardan nada; `$Central(null)` devuelve la vista viva.

## Siempre ignorados

`__proto__`, `constructor`, `prototype` y el `Symbol.toStringTag` de una clase.
