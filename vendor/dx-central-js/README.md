# DX Central

**Immutable, Prototype-Safe, and Fail-Fast Configuration Management for JavaScript.**

**DX Central** provides a robust, zero-dependency system to manage application configurations and shared state. It enforces strict immutability, ensuring your configuration objects are effectively **Write Once Read Many**.

---

## 🚀 Installation

Install the package via NPM:

```bash
npm install dx-central-js
```

Import it directly into your ESM modules:

```javascript
import { $Settings, $Config, $Register, $Central } from 'dx-central-js';
```

ESM only (`import`). Node.js 16 or newer, or any modern browser.

---

## 💡 Why DX Central?

In complex applications (especially those with plugins, micro-frontends, or heavy dependency injection), global configurations are prone to runtime mutations. DX Central protects your app by providing:

1. **Tamper-Proof State:** Once a value is initialized, it is locked deeply. It cannot be reassigned, deleted, or redefined.
2. **Fail-Fast Philosophy:** Instead of silently ignoring bad mutations, DX Central throws descriptive errors immediately, pointing you exactly to the violation.
3. **Security First:** Explicitly blocks Prototype Pollution attacks (`__proto__`, `constructor`, `prototype` are ignored completely).
4. **Circular-Reference Safe:** Objects that reference each other, or themselves, are copied and merged without endless loops.

---

## 📖 API Reference & Patterns

DX Central exposes three distinct patterns depending on your architecture.

### 1. `$Settings` (The Global Singleton)
Best for centralized, application-wide configurations (e.g., environment variables, API endpoints). 

You call `$Settings` as a function to initialize/add properties, and use it as an object to read values.

```javascript
import { $Settings } from 'dx-central-js';

// 1. Initialize (Can be called multiple times to add NEW keys)
$Settings({
    api: { url: 'https://api.myapp.com', timeout: 5000 },
    debugMode: true
});

// 2. Access values safely anywhere in your app
console.log($Settings.api.url); // 'https://api.myapp.com'

// ❌ 3. Mutations are strictly forbidden
$Settings.debugMode = false;      // THROW: Cannot reassign "debugMode"
$Settings.api.timeout = 10000;    // THROW: Cannot reassign "timeout"
$Settings.api.retries = 3;        // THROW: Set with Settings({ "retries": 3 })
delete $Settings.api;             // THROW: Can't delete "api"

// ❌ 4. Modifying existing structures via function throws error too
$Settings({ debugMode: false });  // THROW: Cannot reassign "debugMode"
```

### 2. `$Config` (The Scoped Factory)
Best for creating unique, isolated, and immutable configuration instances (e.g., database connections, localized server instances).

```javascript
import { $Config } from 'dx-central-js';

const myServerConfig = $Config({ port: 8080, host: 'localhost' });
const myDbConfig = $Config({ port: 5432, user: 'admin' });

// These are entirely independent
console.log(myServerConfig.port); // 8080
console.log(myDbConfig.port);     // 5432

// You can expand them later by calling them as functions:
myServerConfig({ protocol: 'https' });
console.log(myServerConfig.protocol); // 'https'
```

### 3. `$Register` & `$Central` (The Distributed Registry)
**This is the most powerful feature for modular or plugin-based apps.** It allows isolated modules to contribute to a shared state asynchronously. 

⚠️ **Rule of `$Register`:** *First-come, first-served.* If two modules try to register the same key, the first one wins. Subsequent attempts to overwrite existing keys are safely **ignored** (without throwing errors), protecting the core state from rogue plugins.

**Plugin A (Loads first):**
```javascript
import { $Register } from 'dx-central-js';

// $Register is chainable!
$Register({ theme: { primary: 'blue' } })
         ({ analytics: { enabled: true } });
```

**Plugin B (Attempting to hijack a setting):**
```javascript
import { $Register } from 'dx-central-js';

$Register({ 
    theme: { primary: 'red' }, // Will be IGNORED (Plugin A got here first)
    featureFlags: { beta: true } // Will be ADDED (It's a new key)
});
```

**Application Core / Bootstrap:**
```javascript
import { $Central } from 'dx-central-js';

// A live, immutable view of everything registered so far
// (modules that register later show up in it too)
const appState = $Central();

console.log(appState.theme.primary); // 'blue' (Protected by Plugin A)
console.log(appState.featureFlags.beta); // true

// You can also merge the global registry into a local object securely.
// This returns a new immutable snapshot; the object you pass is never modified,
// and its own keys win over registered ones:
const localConfig = $Central({ localKey: 123 });
```

If you pass a function, there is no copy: the registered keys that it doesn't have are added to the function itself, locked, and you get an immutable view of it. What the function already has or inherits (the static fields of its class and of the classes that it extends) wins whole: it is not completed with the registered keys and the library doesn't write to it or lock it, so an object of its own is handed out as it is. A function that can't take new keys (frozen, or already stored in a configuration) throws a `TypeError` when there is something to add.

---

## 🛑 Error Handling Guide

DX Central stops execution the moment a developer tries to break immutability. 

| Error Message / Behavior | Cause | Developer Fix |
| :--- | :--- | :--- |
| `Cannot reassign "[prop]"` | Tried to update an existing key via assignment or functional call. | Structure your app to initialize config values only once. |
| `Cannot reassign "a"."b"` | Same as above, for a nested key (the message shows the full path). | Nested structures are deeply locked. |
| `Set with [Name]({ "prop": value })` | Tried to add a *brand new* key using `=` assignment, at any depth (`$Settings.a.c = 1`, `list.push(3)`). | Use the functional approach: `$Settings({ newKey: 'value' })`. |
| `Can't delete "[prop]"` | Used the `delete` keyword on any managed object (root or nested). | Deletion is forbidden to ensure reliable state. |
| `Cannot change prototype of...` | Attempted to use `Object.setPrototypeOf`. | Action blocked for security. |
| `Cannot prevent extensions of...` | Attempted to use `Object.freeze` / `Object.preventExtensions` on a managed object. | Not needed: it is already locked. |
| `TypeError: Unsupported value type "[object Date]" at "a"."b"` | Tried to store a `Date`, `Map`, `Set`, `RegExp`, `Promise`... which cannot be locked deeply. | Store a plain value instead (e.g. an ISO string or a timestamp). |
| `TypeError: Unsupported value type "Db" at "db": only own properties...` | Tried to store a class instance that has methods or accessors (or an object made with `Object.create(other)`): what it inherits would be lost in the copy. | Store its plain data, or a function that returns the instance (`{ db: () => db }`). |
| `TypeError: Central cannot add "[prop]" to a function that is not extensible...` | Called `$Central(function)` with a function that is frozen, sealed or already stored in a configuration, when the registry has keys that it doesn't have. | Pass it before it is frozen or stored, or pass an object: `$Central({ run: fn })`. |
| `TypeError: [Name] expects an object, received "[object Undefined]"` | Called `$Settings`, `$Config`, `$Register` or `$Central` with something that has no keys to store: `undefined`, a string, a `Map`, a module namespace... | Check where the value comes from. For an optional source: `$Settings(source \|\| {})`. For a module namespace (`import * as defaults`): `$Settings({ ...defaults })`. |

---

## 🛠️ Behavior Notes for Developers

* **Deep Immutability:** When you pass an object to DX Central, it recursively traverses it and stores a *copy*. Every nested object and array becomes deeply read-only: values cannot be reassigned or deleted, and no new keys can be added to them directly. Only plain objects, arrays, functions and primitives are supported; anything else (`Date`, `Map`, `Set`, class instances with methods...) is rejected, because it could not be locked or copied whole.
* **Valid Sources:** `$Settings`, `$Config`, `$Register` and `$Central` take a plain object, an array (its indexes are the keys), a function (its own properties are stored, like the static fields of a class) or another configuration (`$Config($Settings)` copies what it holds at that moment). Anything else throws a `TypeError`. Called without arguments they store nothing, and `$Central()` (also with `null` or `undefined`, for an optional source) returns the live view of the registry. The own keys of the source are stored whether they are enumerable or not, and the copy shows all of them (an object that comes from a transpiled module brings its `__esModule`): spread the source (`$Settings({ ...source })`) to leave the hidden ones out.
* **Atomic Updates:** A call is validated completely before anything is stored. If it throws, nothing from that call was applied (`$Settings({ newKey: 1, existingKey: 2 })` does not add `newKey`). Getters are read once, and their value is stored.
* **Shared & Circular References:** An object referenced several times within one call is copied once and shared by every key that referenced it (later additions through one key are visible through the others), and circular references are copied safely. The nesting is only limited by the call stack: a few thousand levels.
* **Array Merging & Methods:** With `$Settings` and `$Config`, arrays are locked by index: adding `[3, 4]` to a key that holds `[1, 2]` throws a conflict on index `0`. With `$Register` and `$Central(object)`, a list is a single value: the first one registered is kept whole and the others are ignored. Because arrays are strictly locked, methods that mutate them in place (`push`, `pop`, `splice`, `sort`) will throw. If you need derived arrays, use pure methods like `.map()` or `.filter()`. An instance of a subclass of `Array` is stored as a plain array.
* **Function Merging:** When you register a function into DX Central, the original function reference is shallow-frozen using `Object.freeze()`. This ensures absolute integrity and prevents backdoor mutations via external references. The same goes for the function behind what `$Central(function)` returns, when you store that.
* **Enumeration & JSON:** `Object.keys()`, spread (`{ ...$Settings }`), `in` and `JSON.stringify()` work as expected. `$Settings.toJSON()` returns a plain top-level snapshot (a `toJSON` key of your own takes precedence).
* **Prototype Nullification:** The structures managed by DX Central inherit from `Object.create(null)`, so nested objects do **not** have methods like `.hasOwnProperty()` or `.toString()` (use `'key' in object`), and any key name (including `toString` or `valueOf`) is safe to use. Only `__proto__`, `constructor`, `prototype` and the `Symbol.toStringTag` of a class are ignored.
* **`$Settings` and `$Config(...)` are functions:** while nobody sets a key with that name, they show the methods of any function: `$Config({ port: 80 }).bind` is not `undefined`, and neither are `call`, `apply`, `toString`... For an optional key with one of those names, check `Object.keys(config).includes('bind')`, or nest it (`config.server.bind`). `console.log($Settings)` prints a function: use `console.log({ ...$Settings })` to see the values.
* **Copies for other APIs:** `structuredClone`, `postMessage` and IndexedDB don't accept a configuration, because it is made of proxies. Pass them `JSON.parse(JSON.stringify($Settings))`.
* **Shared State:** `$Settings` and the registry of `$Register` are one for the whole application. On a server that includes every request, so don't store in them what belongs to one user: use `$Config`.

---

## TypeScript

Types are included. `$Config` infers them from the object; declare the shape of the global ones once:

```typescript
declare module 'dx-central-js' {
  interface SettingsData { api: { url: string; timeout: number } }
  interface CentralData { theme: { primary: string } }
}

$Settings.api.url;         // string, read-only
$Central().theme.primary;  // string, read-only
```

A `$Config` that is expanded later is typed by what that call returns, which is the same configuration:

```typescript
const base = $Config({ port: 8080 });
const server = base({ protocol: 'https' });

server.protocol; // string, read-only
server.port;     // number, read-only
base.protocol;   // error: the type of `base` doesn't know about it
```

---

## ⬆️ Upgrading

From 3.x: version 4 rejects two things that lost data in silence, sources that are not objects and class instances with methods. See "Breaking Changes" in [CHANGELOG.md](CHANGELOG.md).

---

## 📝 License

MIT License.

Copyright © 2026 [OKZGN](https://okzgn.com)