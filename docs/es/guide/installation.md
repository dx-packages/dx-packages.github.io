# Instalación y compatibilidad

Instala solo lo que uses. Cada paquete es independiente.

::: code-group

```bash [npm]
npm install dx-object-js dx-save-js dx-data-js dx-central-js dx-bind-js
```

```bash [pnpm]
pnpm add dx-object-js dx-save-js dx-data-js dx-central-js dx-bind-js
```

```bash [yarn]
yarn add dx-object-js dx-save-js dx-data-js dx-central-js dx-bind-js
```

```bash [bun]
bun add dx-object-js dx-save-js dx-data-js dx-central-js dx-bind-js
```

:::

```js
import { DXObject } from 'dx-object-js';
import { PersistenceForm } from 'dx-save-js';
import DATAX, { DATA } from 'dx-data-js';
import { $Settings, $Config } from 'dx-central-js';
import { Bind, Registry } from 'dx-bind-js';
```

## Requisitos

| Paquete | Node.js | Navegadores |
| --- | --- | --- |
| `dx-object-js` | 16 o posterior | Cualquier navegador moderno |
| `dx-save-js` | 18 o posterior | Cualquier navegador moderno |
| `dx-data-js` | 16 o posterior | Cualquier navegador moderno |
| `dx-central-js` | 16 o posterior | Cualquier navegador moderno |
| `dx-bind-js` | 16 o posterior | Cualquier navegador moderno |

Todos son **solo módulos ES**. Desde un archivo CommonJS, cárgalos con `await import('dx-object-js')`.

## Sin paso de compilación

Los navegadores modernos pueden importarlos directamente desde una CDN que sirva paquetes npm como módulos ES:

```html
<script type="module">
  import { DXObject } from 'https://esm.sh/dx-object-js';

  const form = DXObject({});
  form.user.name = 'Ana';
  console.log(JSON.stringify(form));
</script>
```

En producción, fija una versión (`https://esm.sh/dx-object-js@<versión>`) o instala el paquete y empaquétalo.

## TypeScript

Las declaraciones vienen incluidas: no hay nada más que instalar. Dos notas:

- Para usar la notación de punto en las propiedades de DATAX, deja `noPropertyAccessFromIndexSignature` desactivado (lo está por defecto).
- DX Central y DX Data permiten declarar una vez la forma de sus objetos globales con *module augmentation*. Mira [DX Central y TypeScript](/es/central/typescript) y [los adaptadores](/es/data/adapters).

## Algo que saber sobre servidores

`$Settings`, el registro de `$Register`, `DATAX`, `DATA` y el registro de DX Bind son **uno solo para todo el proceso**. En un servidor, eso significa que todas las peticiones los comparten. No guardes ahí datos de un usuario (usa `$Config` u objetos normales).
