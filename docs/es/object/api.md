# Referencia de la API

```js
import { DXObject, toRaw, isGhost } from 'dx-object-js';
```

## `DXObject(target?, options?)`

Devuelve un proxy observable en profundidad y con autocreación sobre `target` (un objeto normal o un array; `{}` por defecto). El destino **no se copia**: los cambios se hacen en él.

### Opciones

| Opción | Tipo | Por defecto | Descripción |
| --- | --- | --- | --- |
| `onMutation` | `(path, payload, parent, root) => void` | — | Tras cada cambio. `payload` es el valor, `{ method, args, result }` o `{ property, value }`. |
| `onUndefined` | `(path, parent, root) => any` | — | Al leer una propiedad que no existe. Un valor distinto de `undefined` sustituye al fantasma. |
| `onError` | `(message, context) => void` | `console.error` | Operaciones bloqueadas y errores de tus callbacks. |
| `depth` | `number` | `10` | Ruta más larga que pueden crear los fantasmas, desde la raíz. Entre 1 y 100. |
| `skipUnchanged` | `boolean` | `false` | No llamar a `onMutation` si se asigna un valor igual según `Object.is`. |
| `arrayMutators` | `string[]` | `[]` | Más nombres de método que se notifican como cambios. |

## `toRaw(value)`

El objeto que hay detrás de un proxy, sin copiarlo. Un fantasma da `undefined` (o, si ya se escribió a través de él, el objeto en el que se convirtió). El resto de valores se devuelven tal cual.

## `isGhost(value)`

`true` para el sustituto de una propiedad que no existe. Los fantasmas siempre son verdaderos, así que así se distingue «falta» de «está».

## Garantías

- Leer nunca crea nada.
- Lo que asignas se guarda sin proxies, así que `toRaw(data)` funciona con `structuredClone`.
- Una ruta da el mismo proxy mientras contenga el mismo objeto. Un objeto guardado en dos rutas tiene un proxy por ruta: compáralos con `toRaw`.
- Una variable con un fantasma pasa a ser el objeto que crea el primer cambio hecho a través de ella.
- Los métodos de las instancias de clase se ejecutan sobre la instancia real, así que los campos privados siguen funcionando.
