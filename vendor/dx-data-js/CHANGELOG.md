# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [5.0.0] - 2026-12-30

### Changed (behavior)
- **DATAX:** objects of the built-in classes (`Date`, `Map`, `Set`, `File`, DOM nodes...), and of the classes that extend them, are no longer wrapped: inside an intercepted property, calling any of their methods threw `TypeError`. Now they work, and what changes inside them doesn't reach the handlers. `.on()` refuses a property that holds one, and an intercepted object can't be replaced by one; both log a warning.
- **DATAX:** the objects inside an intercepted property keep the same proxy when the whole value is replaced. After `DATAX.list = DATAX.list.filter(...)`, every remaining item was a different object: `includes()` didn't find the ones already read, and templates that track them by identity drew them again. If you relied on that to make a child component repaint, copy the changed item (`{ ...item }`).
- **DATAX:** a function assigned to a property that holds `null` or `undefined` is stored. Before, it was run and its result stored, so a callback couldn't be saved there. A function still updates any other value (`DATAX.count = n => n + 1`).

### Fixed
- **DATAX:** every `DATAX.user = { ...DATAX.user }` stacked another interceptor on the nested objects, so handlers ran one more time after each update. The same happened on every step through two properties that contain each other.
- **DATAX:** assigning a property also read it, so a signals effect that wrote one depended on it and ran forever.
- **DATAX:** after `.off()`, the objects that had been assigned back while intercepted were still proxies, which `structuredClone` and `postMessage` reject. The original objects are put back, also when the whole value had been read from another property.
- **DATAX:** reading an object inside a frozen object threw `TypeError`.
- **DATAX:** writing to an object created from an intercepted one (`Object.create(DATAX.user)`) changed the original.
- **DATAX:** `delete DATAX.prop` did nothing, and `delete DATAX.on` broke the store. The first now clears the property and the second is refused.
- **DATA:** an interceptor that unsubscribed itself while running made the next one be skipped. One that is subscribed by another while running starts with the next value.
- **DATA:** after `delete DATA.prop`, `DATA.on('prop', ...)` did nothing: its interceptors never ran.
- **DATA:** when the same function was subscribed twice, `off()` could remove the other subscription.
- README: with the Angular adapter, a property that started as `null` never notified the changes made inside its object. Its signals could also be written directly, which skips the interceptors: they are now read-only. **If you copied that adapter, update it.** The installation and import names were also wrong (`dx-data` instead of `dx-data-js`).

### Added
- **DATAX:** `.on()` accepts a fourth argument, `replaceHandler(value, previousValue)`, to validate or cancel the replacement of the whole object.
- **DATAX:** the `setHandler` receives the proxy of the object being changed as third argument.
- **DATAX:** a function updates an intercepted property too (`DATAX.user = u => ({ ...u, age: 31 })`). Before, it was refused.
- README notes on what can be intercepted, on writing an adapter and on `DATA.off()`.

### Removed
- TypeScript: the `IDATAXContext` type. It described an internal structure that no function of the library gives or takes.

## [4.0.0] - 2026-10-31

### Changed (behavior)
- **DATAX, vanilla adapter:** `DATAX.prop` now returns the value itself (`DATAX.user.name`), as the README described. Before, it returned an accessor function, so the value had to be read as `DATAX.prop()`. Custom adapters are unaffected: `DATAX.prop` still returns the adapter's `get` (for example an Angular signal).
- **DATAX `getHandler`:** returning `undefined` now keeps the real value, same as `DATA`. Before, `undefined` replaced the read value, so a handler that only logged made every read return `undefined`. The handler can no longer force `undefined`.
- **DATAX handlers:** symbol keys (`Symbol.iterator`, etc.) skip both `setHandler` and `getHandler`.
- **DATAX `delete`:** `delete DATAX.prop.key` now goes through the `setHandler`, reported as a set to `undefined`. Returning `false` cancels it, and it notifies the reactivity adapter. Before, it bypassed handlers and reactivity.

### Fixed
- `DATAX.on()` threw `update is not a function` on the first mutation with the vanilla adapter.
- `DATAX.off()` re-wrapped the value in a Proxy, so handlers kept firing and reading a nested object threw `TypeError`. Proxies captured before `off()` are now transparent.
- Property names that exist on `Object.prototype` (`constructor`, `toString`, ...) threw `TypeError` on assignment in `DATAX`, and `DATA` treated them as previous values. They are now ordinary properties.
- Assigning `DATAX.on` or `DATAX.off` threw `TypeError`; it now logs an error and is ignored. `DATA.on('on')` no longer throws.
- `DATAX.on` and `DATAX.off` no longer depend on `this`, so they work when destructured.
- `DATAXReactivityAdapter()` threw `TypeError` when the adapter's `create` returned `undefined`; it now logs an error and keeps the current adapter.

### Added
- Test suite (`npm test`, uses `node:test`, no dependencies).
- README notes on `delete`, the `getHandler` return semantics and how reads differ between the vanilla adapter and others.
