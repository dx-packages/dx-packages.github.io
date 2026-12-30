# DATA properties

`DATA` is a plain object. `.on()` attaches middleware to one property.

```js
import { DATA } from 'dx-data-js';

const subscription = DATA.on(name, setInterceptor, getInterceptor);
subscription.off(); // remove this one
DATA.off(name);     // remove the property and all its interceptors
```

<<< @/snippets/data/data.js

<RunExample id="data/data" />

## Rules

- An interceptor that returns `undefined` keeps the value as it was.
- Interceptors run in the order they were added.
- If the property already had a value, its first `.on()` passes it through the interceptor.
- `on` and `off` are reserved names.
