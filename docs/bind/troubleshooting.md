# Troubleshooting

## Errors name what failed

<<< @/snippets/bind/errors.js

<RunExample id="bind/errors" />

## `"x" Unknown or undefined namespace source`

You asked for a namespace in `namespaces` that isn't registered, or that isn't an object, function or class.

## `name` or `length` is missing

Those are left out when a namespace is a function, and DX Central configurations are functions. Register a copy: `Registry({ config: { ...$Settings } })`.

## A bound property is `undefined` in a TypeScript subclass

A normal class field (`service!: …`) is created after the parent's constructor has bound it, and overwrites it. Use `declare service: …`.

## My `middleMode` wrapper is ignored

For plain-object namespaces, the registered keys are written over the container. Wrap values with `lowerMode` instead.

## The same object is bound in two places and changes don't propagate

`Bind` copies the values into each target. Bind the registered object itself with `middleMode: (source) => source`.
