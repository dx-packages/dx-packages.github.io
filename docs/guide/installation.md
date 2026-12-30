# Installation and compatibility

Install only what you use. Each package stands on its own.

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

## Requirements

| Package | Node.js | Browsers |
| --- | --- | --- |
| `dx-object-js` | 16 or newer | Any modern browser |
| `dx-save-js` | 18 or newer | Any modern browser |
| `dx-data-js` | 16 or newer | Any modern browser |
| `dx-central-js` | 16 or newer | Any modern browser |
| `dx-bind-js` | 16 or newer | Any modern browser |

All of them are **ES modules only**. From a CommonJS file, load them with `await import('dx-object-js')`.

## Without a build step

Modern browsers can import them straight from a CDN that serves npm packages as ES modules:

```html
<script type="module">
  import { DXObject } from 'https://esm.sh/dx-object-js';

  const form = DXObject({});
  form.user.name = 'Ana';
  console.log(JSON.stringify(form));
</script>
```

In production, pin a version (`https://esm.sh/dx-object-js@<version>`) or install the package and bundle it.

## TypeScript

Declarations are included: there is nothing else to install. Two notes:

- To use dot notation on DATAX properties, keep `noPropertyAccessFromIndexSignature` off (it is off by default).
- DX Central and DX Data let you declare the shape of their global objects once, with module augmentation. See [DX Central and TypeScript](/central/typescript) and [framework adapters](/data/adapters).

## One thing to know about servers

`$Settings`, the `$Register` registry, `DATAX`, `DATA` and the DX Bind registry are **one for the whole process**. On a server that means every request shares them. Keep per-user data out of them (use `$Config` or plain objects instead).
