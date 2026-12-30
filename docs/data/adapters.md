# Framework adapters

By default `DATAX.name` returns the value. With an adapter, each property is wrapped in your framework's primitive and `DATAX.name` returns its getter, so you read it as `DATAX.name()`.

```js
DATAXReactivityAdapter(adapter); // once, before creating any property
```

## Writing one

`create(initialValue)` returns `{ get, set, update }`:

- `get` is what `DATAX.name` returns. It is called on its own, so it can't depend on `this`.
- `update(fn)` receives a function of the current value. **It must notify even if it gets the same object back**, because objects are changed in place.
- Keep objects as they are (no deep wrapping).

Changes **inside** an object only notify if the property is being watched with `.on()`, even with an empty handler. Reassigning the property always notifies.

## Vue

<<< @/snippets/frameworks/datax-vue.js

Read the final value inside a `computed`: one that returns the inner object gets the same object after a change, so it doesn't notify.

## React

A small adapter plus a `useDatax()` hook built on `useSyncExternalStore`:

<<< @/snippets/frameworks/datax-react.jsx

## Angular

Signals, as published in the DX Data README:

```ts
import { IDATAXReactivityAdapter, DATAXReactivityAdapter } from 'dx-data-js';
import { signal, WritableSignal } from '@angular/core';

export const AngularReactivityAdapter: IDATAXReactivityAdapter = {
    // Objects are changed in place, so the same object must always count as a change.
    options: { equal: function(a: any, b: any){ return Object.is(a, b) && (a === null || typeof a !== 'object'); } },
    create: function(initialValue){
        const sig: WritableSignal<any> = signal(initialValue, this.options);
        return {
            get: sig.asReadonly(),
            set: sig.set,
            update: sig.update
        };
    }
};

DATAXReactivityAdapter(AngularReactivityAdapter);
```

## Rules

- Set the adapter at startup: existing properties keep the one they were created with.
- Give every property a value (even `null`) before reading it, or `DATAX.name()` throws.

## TypeScript

Declare your properties once for autocomplete:

<<< @/snippets/ts/data.ts
