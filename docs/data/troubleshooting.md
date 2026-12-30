# Troubleshooting

## The screen doesn't update when something inside changes

With an adapter, watch the property (`DATAX.on(name, () => {})`) so inner changes notify. In Vue, read the final value in your `computed`.

## `"user" property is an object that can't be another type`

While intercepted, a property only takes objects. `DATAX.off('user')` first.

## `Property "user" already on.`

Each property has one interceptor. Call `DATAX.off()` before `on()`.

## `Property "user" doesn't exist.`

`.on()` needs a value first: `DATAX.user = {...}`.

## `property isn't an object that can be intercepted`

`.on()` works on plain objects, arrays and class instances. For primitives, use [`DATA`](/data/data).

## `DATAX.name is not a function`

Without an adapter, `DATAX.name` is the value: don't call it. With one, give the property a value before reading it.

## `includes()` or `===` fail on items

You read proxies from intercepted properties. Compare ids.

## `DataCloneError` with `structuredClone`

Pass `JSON.parse(JSON.stringify(value))`.

## Data from one user shows up for another (server)

`DATAX` and `DATA` are shared by the whole process. Don't store per-request data in them.
