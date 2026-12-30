# Vue, React and more

The engine only needs to hear each change **before** it is applied, and to write values back with `object[property] = value`. A small `PersistenceFormSetFn` does that in any framework.

## Vue

<<< @/snippets/frameworks/AutosaveForm.vue

The engine gets the proxy over the reactive object, so a rollback repaints the input.

## React

React state is replaced, not mutated, so keep the values in a small store and subscribe to it:

<<< @/snippets/frameworks/AutosaveForm.jsx

Call `PersistenceFormSetFn` once, outside your components.

## DX Data

If your store is [DX Data](/data/), [watch its properties directly](/save/entities#with-dx-data). It works with every [DATAX adapter](/data/adapters).

## When you only hear after the change

Watchers and events usually run after the value is in place. Pass the previous value as the last argument, or the engine takes the new one for the old one and there is nothing to save or undo:

<<< @/snippets/save/notify-after.js

<RunExample id="save/notify-after" />

The same applies to `PersistenceReactive`: `callback.call(object, property, value, { previousValue })`.

## Stores you can't write with `=`

If assigning `object[property] = value` doesn't update your store (Solid stores, for example), give the engine an object whose setter applies changes the store's way.
