# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [4.0.0] - 2026-12-30

### ⚠️ Breaking Changes

- **Invalid sources are rejected.** `$Settings(undefined)`, `$Config('text')`, `$Register(new Map())` or `$Central(5)` stored nothing and reported nothing. They now throw `TypeError: Settings expects an object, received "[object Undefined]"`. Calling them without arguments is still valid, and so are `$Central(null)` and `$Central(undefined)`, which return the live view like `$Central()`.
- **Class instances with methods are rejected.** Storing one that has methods or accessors, or an object made with `Object.create(other)`, lost in silence what it inherited. It now throws `TypeError: Unsupported value type "Db" at "db": only own properties can be stored, what it inherits from its prototype would be lost`, as the documentation said. Instances that only hold data are still copied.
- **`$Central(function)` only writes the keys that it adds.** An object that the function already had under a registered key was completed with the registered ones, which were written into it and locked. What the function already has or inherits now wins whole, as it is (see Security).

### Security

- **`$Central(function)` and `$Central(list)` wrote the registry into objects that were not theirs.** With a registered key of the same name, the keys of the registry were written, locked for good, into a plain object that the function already had, into a static field that its class inherits from another one (which every class that extends it shares) and, for a key called `Symbol.unscopables`, into the built-in `Array.prototype[Symbol.unscopables]`. Only the containers that the library creates are completed now.
- **Prototype pollution through lists.** A list with an own `__proto__` property, which `structuredClone()`, `postMessage()` or IndexedDB deliver as ordinary data, could add permanent keys to `Object.prototype` and `Array.prototype` when it was stored. `__proto__`, `constructor` and `prototype` are now ignored in lists too, as in objects.

### Fixed

- `$Register` and `$Central(object)` mixed lists: `['a']` and then `['b', 'c']` gave `['a', 'c']`. The first list is now kept whole.
- An object and an array at the same key were merged into each other. They now conflict.
- `$Central($Settings)` and `$Central($Config(...))` threw `Cannot define property` as soon as the registry had a key of its own. They now return a merged copy, like with any other object.
- `$Settings.name` and `$Settings.length` returned the ones of the internal function (`'Settings'` and `1`) when nobody had set them, and `$Settings.caller` and `$Settings.arguments` threw. A function used as a source stored its own `name`, `length` and `prototype` too.
- A list with a property called like one of the methods of arrays (`list.keys = [...]`) threw `Cannot reassign`.
- Some calls that failed left part of their keys stored: the ones with a function that can't be frozen, or with a getter that failed the second time it was read. Getters are now read only once.
- `$Config({ view: $Central(fn) })` threw `Cannot prevent extensions of Register`, and so did `$Central()` when the registry had a key called `caller` or `arguments` and it received a function. What `$Central(function)` returns can now be stored, and the function behind it is frozen like any other function that is stored.
- `$Central(function)` with a function that can't take new keys threw a native `TypeError`, in some cases after writing part of the registry to it. It now throws `TypeError: Central cannot add "key" to a function that is not extensible (it is frozen, or stored in a configuration)` before anything is written.
- A class with a static `Symbol.toStringTag` left a configuration that was no longer read as an object: `$Central(config)` and `$Config({ copy: config })` copied nothing from it, and after `$Register(Class)` no `$Central(object)` received the registry any more. That key is now ignored, like `__proto__`.
- The errors of the nested keys of the registry advised `Central({...})` instead of `Register({...})`.
- Assigning an object that can't be converted to a string (`$Settings.defaults = namespace`) threw a native `TypeError` instead of the DX Central error. That error no longer includes the source code of the functions.
- README: the installation and import names were wrong (`dx-central` instead of `dx-central-js`).

### Added

- TypeScript declarations.
- README notes on servers, on `console.log`, on the APIs that don't accept proxies, on the keys of a source that are not enumerable and on the types of a `$Config` that is expanded later.

## [3.0.0] - 2026-10-31

### ⚠️ Breaking Changes

- **Unsupported values are rejected.** Storing a `Date`, `Map`, `Set`, `RegExp`, `Promise` or any other value that cannot be locked deeply now throws `TypeError: Unsupported value type "[object Date]" at "a"."b"`. Previously these values were stored by reference and remained mutable. Store a plain value instead (e.g. an ISO string or a timestamp).
- **Nested objects throw DX Central errors.** Reassigning or deleting a nested value now throws `Cannot reassign "prop"` / `Can't delete "prop"` (an `Error`) instead of the native `TypeError`. Mutating array methods (`push`, `pop`, `splice`, `sort`...) also throw.
- **`$Central(object)` no longer modifies its argument.** It returns a new immutable copy that merges the object with the registry (the object's own keys win). Passing a function keeps the previous behavior: the function itself is used as the container.
- **Merged functions are no longer merged as objects.** A key that holds a function now conflicts with an object (or vice versa) instead of trying to merge properties into the frozen function.
- **Keys such as `toString`, `valueOf` or `hasOwnProperty` are now stored.** They were silently dropped before. Only `__proto__`, `constructor` and `prototype` are ignored.

### Fixed

- Nested objects and arrays were not actually locked: new keys could be added (`$Settings.api.extra = 1`) and arrays could grow (`list.push(3)`). They are now deeply immutable.
- An object referenced by several keys in the same call was copied only the first time; the other keys got an empty object. Shared references now keep their content (and stay the same object), and circular references are still copied safely.
- A failing call could leave part of its keys applied. Every call is now simulated completely before anything is stored, so it is atomic, including conflicts caused by shared or circular references within the same call.
- Error messages for nested conflicts reported only the parent key (`Cannot reassign "a"` instead of `Cannot reassign "a"."b"."c"`).
- Async functions, generators and other non-plain functions crashed with `Cannot read properties of undefined (reading 'length')`.
- `$Config` / `$Settings` instances nested as values could fail halfway through a call. They are now copied by their data, like top-level sources.
- `$Settings.constructor` (and `$Config(...).constructor`) exposed the `Function` constructor.

### Added

- `Object.keys()`, spread (`{ ...$Settings }`), the `in` operator and `JSON.stringify()` now work on `$Settings` and `$Config` instances. A `toJSON()` method returns a plain top-level snapshot (a `toJSON` key of your own takes precedence).
- `Object.freeze()` / `Object.preventExtensions()` on a managed object throw `Cannot prevent extensions of...`.
- Test suite (`npm test`, Node's built-in test runner).
