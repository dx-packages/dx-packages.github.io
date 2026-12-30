# Propiedades DATA

`DATA` es un objeto normal. `.on()` le pone *middleware* a una propiedad.

```js
import { DATA } from 'dx-data-js';

const subscription = DATA.on(name, setInterceptor, getInterceptor);
subscription.off(); // quita solo este
DATA.off(name);     // quita la propiedad y todos sus interceptores
```

<<< @/snippets/data/data.js

<RunExample id="data/data" />

## Reglas

- Un interceptor que devuelve `undefined` deja el valor como estaba.
- Los interceptores se ejecutan en el orden en que se añadieron.
- Si la propiedad ya tenía valor, su primer `.on()` lo pasa por el interceptor.
- `on` y `off` son nombres reservados.
