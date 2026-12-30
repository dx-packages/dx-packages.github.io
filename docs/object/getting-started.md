# Getting started

## Install

```bash
npm install dx-object-js
```

## 1. Wrap an object

```js
import { DXObject } from 'dx-object-js';

const data = DXObject(); // or DXObject(existingObject, options)
```

The object you pass is **not copied**: changes are made in it.

## 2. Write anywhere

```js
data.user.profile.name = 'Ana';   // creates user and profile
data.user.tags.push('admin');     // creates the array
data.items[0].sku = 'A-1';        // a numeric key creates an array
```

## 3. React to changes

`onMutation` runs after every change, with the path as an array:

<<< @/snippets/object/quick-start.js{3-5}

## 4. Read safely

Reading something missing gives a **ghost**: a stand-in you can read further or write through. It is not `undefined`, so for default values use `toRaw()`:

<<< @/snippets/object/ghosts.js

<RunExample id="object/ghosts" />

## 5. Get the plain object back

```js
import { toRaw } from 'dx-object-js';

const plain = toRaw(data); // the original object, no proxies
await fetch('/api', { method: 'POST', body: JSON.stringify(plain) });
```

`JSON.stringify(data)` also works: proxies serialize like the object behind them. `structuredClone` and `postMessage` don't accept proxies, so give them `toRaw(data)`.

## Options at a glance

| Option | What it does | Default |
| --- | --- | --- |
| `onMutation` | Called after every change | — |
| `onUndefined` | Decides what a missing property reads as | a ghost |
| `onError` | Called when something is blocked or a callback throws | `console.error` |
| `depth` | Longest path that ghosts may create | `10` |
| `skipUnchanged` | Don't report assigning the same value again | `false` |
| `arrayMutators` | Extra method names to report, e.g. `['fill']` | `[]` |

All of them are in the [API reference](/object/api).
