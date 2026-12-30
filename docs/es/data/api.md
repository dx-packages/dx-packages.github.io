# Referencia de la API

```js
import DATAX, {
  DATA,
  DATAXReactivityAdapter,
  VanillaReactivityAdapter,
} from 'dx-data-js';
```

## `DATAX`

| | |
| --- | --- |
| `DATAX.name = valor` | Crear o asignar. Una función actualiza el valor actual. |
| `DATAX.name` | El valor; con un adaptador, su `get`. |
| `delete DATAX.name` | La pone a `undefined` (no mientras esté interceptada). |
| `DATAX.on(nombre, set, get?, replace?)` | Intercepta un objeto existente. |
| `DATAX.off(nombre)` | Deja de interceptar. |

- `set(subPropiedad, valor, proxy)`: devuelve `false` para cancelar. Un `delete` llega como una escritura de `undefined`.
- `get(subPropiedad)`: devuelve un sustituto, o `undefined` para conservar el valor.
- `replace(valor, valorAnterior)`: se está asignando el objeto entero; devuelve `false` para cancelar.

## `DATA`

| | |
| --- | --- |
| `DATA.on(nombre, set?, get?)` | Añade interceptores; devuelve `{ off() }`. |
| `DATA.off(nombre)` | Quita la propiedad y sus interceptores. |

`set(valor)` y `get(valor)` devuelven un sustituto, o `undefined` para conservar el valor.

## Adaptadores

| | |
| --- | --- |
| `DATAXReactivityAdapter(adaptador)` | Usa `adaptador.create(valor) → { get, set, update }` en las propiedades nuevas. |
| `VanillaReactivityAdapter` | El de por defecto: los valores tal cual. |
