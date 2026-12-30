# DX Data

Reactive state management for JavaScript & TypeScript.

Comes with two tools:

- **DATAX** — A proxy-based store where every property is transparently reactive. Supports swappable adapters for Vanilla, Angular, or any other framework. Ideal for objects you want to intercept deeply.
- **DATA** — A lightweight object where you can attach get/set middleware to any property.

---

## 🚀 Installation

Install the package via NPM:

```bash
npm install dx-data-js
```

ESM only (`import`). Node.js 16 or newer, or any modern browser.

`DATAX` and `DATA` are one for the whole application. On a server that includes every request, so don't store in them what belongs to one user.

---

## 📖 DATAX

### Basic usage

```js
import DATAX from 'dx-data-js';

// Set a value
DATAX.user = { name: 'Ana', age: 30 };

// Read it
console.log(DATAX.user.name); // 'Ana'

// Update it
DATAX.user.name = 'Luis';

// A function updates the current value...
DATAX.count = 1;
DATAX.count = (n) => n + 1; // 2

// ...unless there is nothing to update (null / undefined) or it already is a function: then it's stored
DATAX.onSave = null;
DATAX.onSave = () => console.log('saved');

// Clear it (use .off() first if it's intercepted)
delete DATAX.count; // DATAX.count is undefined
```

Read the properties by their name: `Object.keys(DATAX)`, `'user' in DATAX` and `JSON.stringify(DATAX)` don't list them.

### Intercept a property with `.on()`

Lets you react to any get or set on a property's sub-properties.

```js
DATAX.on('user',
    function(subProperty, value) {
        // Called on every set
        console.log('Changed:', subProperty, '→', value);
    },
    function(subProperty) {
        // Called on every get (optional)
        console.log('Read:', subProperty);
    }
);

DATAX.user.name = 'Carlos'; // → Changed: name → Carlos
```

The `setHandler` can return `false` to cancel the mutation. Each property has one interceptor at a time, so release the previous one first:

```js
DATAX.off('user');

DATAX.on('user', function(subProperty, value) {
    return !(subProperty === 'age' && value < 0); // false: blocked
});
```

`delete DATAX.user.age` goes through the `setHandler` too, reported as a set to `undefined` (return `false` to cancel it).

The `getHandler` can return a value to replace the one being read. Returning `undefined` keeps the real value, same as `DATA`. Symbol keys skip both handlers.

The `setHandler` receives a third argument, the proxy of the object being changed (`this` is the raw object). Writes made through it later are intercepted and notified like any other.

Array methods arrive as the sets they make: `push` sets the new index and then `length`. Cancelling only the first one leaves an empty slot, so check an item before adding it.

### Validate the replacement of the whole object

The `setHandler` runs for changes *inside* the object. Replacing it (`DATAX.user = { ... }`) does not run it: pass a fourth argument to check the new object, and return `false` to cancel it.

```js
DATAX.on('user', onSet, null, function(newUser, previousUser) {
    return !(newUser.age < 0); // false: blocked
});
```

The objects that stay inside are still the same ones for whoever reads them: after `DATAX.list = DATAX.list.filter(...)`, the remaining items are `===` to the ones you read before.

### What can be intercepted

Plain objects, arrays and class instances, at any depth. Built-in objects (`Date`, `Map`, `Set`, `File`, DOM nodes...), and those of the classes that extend them, work normally but their own changes aren't intercepted. Objects inside a frozen object are returned as they are.

Methods that use `#private` fields throw when called on an intercepted class instance, because JavaScript doesn't allow a Proxy to reach them.

What you read from an intercepted property is a Proxy, so it isn't `===` to the object that you stored: after `DATAX.list.push(item)`, `DATAX.list.includes(item)` is `false`. Compare ids, or keep what you read.

`structuredClone`, `postMessage` and IndexedDB don't accept proxies: pass a copy, such as `JSON.parse(JSON.stringify(DATAX.user))`.

### Stop intercepting with `.off()`

```js
DATAX.off('user'); // DATAX.user holds the original object again
```

### Custom reactivity adapter

By default DATAX uses a plain vanilla adapter, where `DATAX.prop` returns the value itself. With any other adapter, `DATAX.prop` returns the adapter's `get` (for example the signal), so you read it as `DATAX.prop()`. You can swap it for any reactive primitive — for example Angular signals:

```ts
import { IDATAXReactivityAdapter, IDATAXProperty, DATAXReactivityAdapter } from 'dx-data-js';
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

// To set the adapter globally
DATAXReactivityAdapter(AngularReactivityAdapter);

// To define state property type definitions
declare module 'dx-data-js' {
    export interface IDATA {
        appName:string;
        appVersion:string;
        appSupportEmail:string;
        appSupportPhone:string;
        mainTitle:string;
        history:any[];
        defaultUser:{ [key: string]: any };
        defaultPlace:{ [key: string]: any };
    }

    export interface IDATAX {
        lang: IDATAXProperty<string>;
        user: IDATAXProperty<{ [key: string]: any }>;
        signedUser: IDATAXProperty<boolean>;
        place: IDATAXProperty<{ [key: string]: any }>;
        logo: IDATAXProperty<string>;
        tabs: IDATAXProperty<boolean>;
        AIAssistantQuestion: IDATAXProperty<string>;
    }
}
```

After this, every new DATAX property will automatically act as an Angular signal, removing the need for explicit `set` or `update` calls; instead, you can simply use `DATAX.property()`.

- Set the adapter when the application starts: the properties that already exist keep the one they were created with.
- Give every property a value before it's read, even if it's `null`. Until then `DATAX.property` is `undefined`, and `DATAX.property()` throws.
- Read the final value inside a `computed`. One that returns an inner object (`() => DATAX.user().address`) gets the same one after a change in it, so it doesn't notify: use `() => DATAX.user().address.city`.

To write an adapter for another framework:

- `get` is what `DATAX.property` returns, so it's called on its own: it can't depend on `this`. Make it read-only: what is written through the primitive itself skips the interceptors, and `.off()` discards it.
- `update` receives a function with the current value. It has to notify even if it gets the same object back, because objects are changed in place.
- The primitive must keep the objects as they are, without wrapping what they contain. In Vue, use `shallowRef` (and `triggerRef` in `update`), not `ref`.

---

## 📖 DATA

### Basic usage

```js
import { DATA } from 'dx-data-js';

DATA.count = 0;
console.log(DATA.count); // 0
```

### Attach interceptors with `.on()`

```js
const sub = DATA.on('count',
    (value) => {
        // Called on every set — return a value to replace it
        console.log('Setting count to', value);
        return value < 0 ? 0 : value; // clamp to 0
    },
    (value) => {
        // Called on every get — return a value to replace it (optional)
        return value * 2;
    }
);

DATA.count = -5;
console.log(DATA.count); // 0 (clamped) * 2 = 0
DATA.count = 3;
console.log(DATA.count); // 3 * 2 = 6
```

If the property already had a value, its first `.on()` passes that value through the interceptor.

You can stack multiple interceptors on the same property:

```js
DATA.on('count', (value) => {
    console.log('Another interceptor:', value);
});
```

### Unsubscribe a specific interceptor

```js
const sub = DATA.on('count', (value) => value * 2);

sub.off(); // only this interceptor is removed
```

### Remove a property entirely with `.off()`

```js
DATA.off('count'); // removes property and all interceptors
```

It's for properties that have been through `.on()`. The rest are removed as in any object: `delete DATA.count`, which also works for those.

---

## TypeScript

All types are available via the `.d.ts` included in the package:

```ts
import type { IDATA, IDATAX, IDATAXReactivityAdapter, IDATAUnsubscribe } from 'dx-data-js';
```

> Add `"noPropertyAccessFromIndexSignature": false` to your `tsconfig.json` to use dot notation on DATAX properties without type errors.

---

## ⬆️ Upgrading

From 4.x: in version 5, built-in objects (`Date`, `Map`, `File`...) are no longer intercepted, the items of a list keep their identity when the list is replaced, and a function assigned to a property that holds `null` is stored. See "Changed (behavior)" in [CHANGELOG.md](CHANGELOG.md).

---

## 📝 License

MIT License.

Copyright © 2026 [OKZGN](https://okzgn.com)