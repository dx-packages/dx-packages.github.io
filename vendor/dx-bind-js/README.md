# DX Bind

DX Bind is a lightweight, framework-agnostic, zero-dependency utility designed to simplify dynamic dependency injection and property binding, making it a perfect companion for Angular, React, Vue, Node.js, or pure Vanilla JavaScript environments.

It allows you to centralize your dependencies and bind them into your objects, functions or classes at runtime with minimal boilerplate.

## 💡 Features

*   **Framework-Agnostic:** Not tied to any framework. Use it wherever you need dynamic dependency resolution.
*   **Prototype-Safe:** Built with security in mind. It uses `Object.create(null)` and strict property filtering to prevent Prototype Pollution.
*   **Namespaced Binding:** Organize your dependencies into modules (e.g., `services`, `config`, `utils`) and keep your target objects clean.
*   **Zero Dependencies:** Tiny footprint, pure JavaScript/TypeScript.
*   **Dynamic:** Supports both class-based injection (using your own injection strategy) and instance-based property binding (binding to `this`).

## ⚡ The 3-Level Pipeline
Processes dependencies through a 3-level transformation pipeline, giving you full control over the lifecycle:

1. **upperMode (Target):** Processes the main object, function or class before binding. Perfect for instantiation (e.g., `(target) => new target()`).
2. **middleMode (Namespace):** Processes the namespace container. Perfect for creating proxies or defining specific object structures.
3. **lowerMode (Property):** Processes namespace property values. Perfect for Lazy Loading, Logging, or Type Conversion.

## 🚀 Installation

Install the package via NPM:

```bash
npm install dx-bind-js
```

ESM only (`import`). Node.js 16 or newer, or any modern browser.

## 📖 Usage

### 1. Configure the Registry
Centralize your services, objects, or classes. You can call `Registry` multiple times to merge new dependencies into the existing global source dependencies. Namespaces that already exist are merged too: new properties are added and repeated ones are replaced.

```typescript
import { Registry } from 'dx-bind-js';

Registry({
  service: {
    auth: AuthService,
    http: HttpClient
  },
  config: {
    apiUrl: 'https://api.example.com'
  }
});
```
A namespace can also be a class instance (`Registry({ http: new HttpClient() })`). Its own properties are copied like any other, so they don't follow later changes in the instance, and its methods and accessors run on the instance (a class that it inherits is bound as it is). If you need the instance itself, return it from `middleMode`: `Bind(this, { namespaces: ['http'], middleMode: (source) => source })`.

The registry is shared by the whole application. On a server that includes every request, so don't store in it what belongs to one user.

### 2. Bind to an Object, Function or Class
You can bind dependencies to an empty object, function or class, or directly to an existing instance (like `this`).

```typescript
import { Bind } from 'dx-bind-js';

// Example: Using in an Angular-like context
export class MyComponent {
  // Only for TypeScript: what Bind() adds. See the note below
  declare service: { auth: AuthService; http: HttpClient };
  declare config: { apiUrl: string };

  constructor() {
    // Bind specific namespaces, using lowerMode for property values transformation
    Bind(this, {
      namespaces: ['service', 'config'],
      lowerMode: (value) => {
        return typeof value === 'function' ? new value() : value;
      }
    });
  }
}
```

```javascript
// Usage in Vanilla JS
class App {
  constructor() {
    Bind(this); // Binds everything to 'this' automatically
    console.log(this.config.apiUrl);
  }
}
```

In TypeScript, declare the bound properties with `declare`. A normal field (`config!: { apiUrl: string }`) compiles too, but in a subclass it sets the property to `undefined` right after the constructor of the parent class has bound it.

## 📖 API

### `Registry(dataToMerge, options?)`
Merges new data into the global source dependencies and returns the resulting global source. It starts as a completely plain object. If a namespace already exists and both are plain objects, their properties are merged into a new one (a copy: later changes in the registered objects don't reach it); otherwise the new namespace replaces it.
- `options`: **Optional**. An object with the following properties:
  - `silent`: **Boolean**.
    - Default is `false`. If `true`, don't throw errors, only error logs: a dependency that fails when it is read is skipped and the rest are registered.

### `SetRegistry(dataToBind, options?)`
Replaces the global source of dependencies and returns previous source. If a dependency fails when it is read, the error names it and the registry stays as it was.
- `options`: **Optional**. An object with the following properties:
  - `raw`: **Boolean**.
    - Default is `false`. If `true`, replaces the global source dependencies with `dataToBind` as it is. By default it is converted to completely plain object.
  - `silent`: **Boolean**.
    - Default is `false`. If `true`, don't throw errors, only error logs: a dependency that fails when it is read is skipped and the rest are registered.

### `EmptyRegistry()`
Clears the global source of dependencies with a completely empty object.

### `Bind(target, options?)`
Binds all the global source dependencies to the target using the pipeline, and returns the target (or what `upperMode` returned).

- `target`: The target object, function or class constructor to bind dependencies. If it already has an object or a function of its own under the name of a namespace, the dependencies are bound into it; any other value that it has there is replaced.
- `options`: **Optional**. An object with the following properties:
  - `upperMode`: **Function (target: any, globalSource:any) => any**
    - Strategy function for target processing.
  - `middleMode`: **Function (namespace: any, previousNamespace:any) => any**
    - Strategy function for namespace containers processing. The dependencies are bound into what it returns. The methods that it already has are kept, instead of the ones that a class instance inherits, so it can wrap them: `(http) => ({ get: (url) => { console.log(url); return http.get(url); } })`.
  - `lowerMode`: **Function (property: any, previousProperty:any) => any**
    - Strategy function for namespace property values processing. It doesn't receive the methods and accessors that a class instance inherits.
  - `namespaces`: **Array<string|symbol>**.
    - Specific dependency names to bind. **If omitted, all dependencies in the global source are bound.**
  - `raw`: **Boolean**.
    - Default is `false`. If `true`, bypasses the reserved properties blacklist (for both namespaces and properties). The `symbol` and `internalSymbol` restrictions still apply.
  - `silent`: **Boolean**.
    - Default is `false`. If `true`, never throw: every error is logged, what failed is skipped and the rest of the dependencies are still bound. If `upperMode` is the one that fails, nothing is bound.
  - `internalSilent`: **Boolean**.
    - Default is `false`. If `true`, only the errors inside a namespace (`middleMode`, `lowerMode` or an invalid namespace) are logged instead of thrown.
  - `symbol`: **Boolean**.
    - Default is `true`. If `false`, namespaces whose key is a `symbol` are not bound.
  - `internalSymbol`: **Boolean**.
    - Default is `true`. If `false`, properties whose key is a `symbol` are not bound.

The errors that `Bind` throws name the namespace and the property that failed, and keep the original error in `cause`. They are new errors with the name of the original one, so check `error.cause` (not `instanceof`) to tell your own errors apart.

## Security
This package implements a contextual, type-based prevention that restricts the binding of critical metadata: `__proto__`, `prototype` and `constructor` always, and also `name`, `length`, `caller` and `arguments` for functions and classes. This keeps your data secure and stable against Prototype Pollution.

The configurations of `dx-central-js` are functions, so a key called `name` or `length` is left out when one is used as a namespace. Register a copy to bind it too: `Registry({ config: { ...$Settings } })`.

---

## ⬆️ Upgrading

From 4.x: in version 5, `Registry()` merges a namespace that already exists instead of replacing it. Use `SetRegistry()` to start over. See [CHANGELOG.md](CHANGELOG.md).

---

## 📝 License

MIT License.

Copyright © 2026 [OKZGN](https://okzgn.com)