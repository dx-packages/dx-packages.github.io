# Recipes

## Form fields into a nested object

Turn `name="address.city"` inputs into the object your API expects. The names come from the page, so the keys that lead to prototypes are refused.

<<< @/snippets/object/recipe-form.js

<RunExample id="object/recipe-form" />

## Group rows into a report

<<< @/snippets/object/recipe-report.js

<RunExample id="object/recipe-report" />

## Build a query from optional filters

<<< @/snippets/object/recipe-query.js

<RunExample id="object/recipe-query" />

## Track unsaved changes

<<< @/snippets/object/recipe-dirty.js

<RunExample id="object/recipe-dirty" />

## Undo

<<< @/snippets/object/recipe-undo.js

<RunExample id="object/recipe-undo" />

## Use it with Vue

Wrap a `reactive()` object. Write through DX Object, which creates what is missing, and read from Vue's object, where what is missing is simply `undefined`.

<<< @/snippets/object/recipe-vue.js

The same in a component:

<<< @/snippets/frameworks/CityField.vue

::: tip Why read from `state` and not from `form`?
On `form`, a missing value is a ghost, and a ghost is truthy: `form.user.city ?? 'No city yet'` would never show the text. For the same reason, don't use `v-model` with a value that may be missing.
:::

MobX and Valtio work the same way: wrap their object with `DXObject()`.
