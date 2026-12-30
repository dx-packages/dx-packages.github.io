# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [5.0.0] - 2026-12-30

### Changed
- **Breaking:** `Registry()` merges a namespace that already exists instead of replacing it. `Registry({ service: { auth } })` and then `Registry({ service: { http } })` left only `http`; both are now kept, and a repeated property takes the new value. The result is a new object, which doesn't follow later changes in the registered ones. Only plain objects are merged: a class, a function or a class instance still replaces the namespace. Use `SetRegistry()` to start over.

### Fixed
- **Security:** a namespace called `__proto__` given to `Registry()` replaced the prototype of a `raw` registry (an object of the application) instead of being registered. It is now one more key, which `Bind()` still leaves out.
- A class instance used as a namespace lost its methods and accessors. They are now bound too, except the ones that the container already has. A class that the instance inherits is bound as it is, so it can still be extended and keeps its static members.
- With `middleMode: (source) => source`, the accessors of the registered object were replaced by the value they had at that moment.
- `Registry()` and `SetRegistry()` threw with `silent: true` when a dependency failed to be read. It is now logged and the rest is registered. Without `silent`, the error names the dependency (`Cannot register "db": ...`) and `SetRegistry()` leaves the registry as it was.
- `Bind()` threw `Object.defineProperty called on non-object` when the target already had a text, a number or `true` under the name of a namespace. It is now replaced by the namespace, as an empty value already was.
- With `silent: true`, an error in `lowerMode` left everything after it unbound. It is now logged and the rest is bound.
- With `silent: true`, a namespace that throws when it is read (an accessor of a `raw` registry) stopped the binding of the next ones.
- Errors in `middleMode` were reported without their message, and anything thrown that isn't an `Error` as `undefined`.
- Async and generator functions weren't treated as functions by the reserved properties blacklist: binding to one with a `name` or `length` namespace threw an error, and using one as a namespace copied its `name` and `length`.
- README: the installation and import names were wrong (`dx-bind` instead of `dx-bind-js`), and `silent` / `internalSilent` didn't describe what they do.

### Added
- The errors keep the original one in `cause`, also when it comes from another realm (an iframe, `node:vm`).
- The type declarations are documented, and `namespaces` accepts read-only arrays.
- README notes on declaring the bound properties in TypeScript, on servers and on binding a configuration of `dx-central-js`.

## [4.0.0] - 2026-10-31

### Changed
- **Breaking:** `Registry()` now returns the resulting global source of dependencies instead of the input it was given, as already stated in its documentation. It also returns it when the input is invalid and `silent` is set.
- `Bind()` only reuses a namespace container that is an **own** property of the target. Inherited properties are no longer passed to `middleMode` as `previousNamespace` nor written to; a new own container is created instead.
- The `raw` option now also bypasses the reserved properties blacklist for top-level namespaces, not only for properties, as documented.

### Fixed
- **Security:** binding a namespace whose name matched an inherited property of the target wrote the dependencies onto that inherited, shared object, with the default options:
  - Onto built-in methods, polluting them for the whole application (e.g. `Function.prototype.call` when binding a `call` namespace to a function or class, or `Date.prototype.getTime` when binding a `getTime` namespace to a `Date`).
  - Onto class members shared by every instance (e.g. a `service()` method of the target's class when binding a `service` namespace).
- Names inherited from `Object.prototype` (e.g. `toString`, `valueOf`, `hasOwnProperty`) are no longer treated as reserved, so they can be used as namespaces and properties.
- `__proto__` is now an actual entry of the reserved properties blacklist; it was previously only blocked by accident.
- `raw: true` no longer ignores the `internalSymbol: false` restriction.
- The README example combining `lowerMode` and `namespaces` used two `Bind()` calls, where the second one overwrote the instances created by the first.

### Added
- Test suite based on `node:test`, run with `npm test`.
- This changelog.

## [3.0.1] and earlier

Not documented.
