# A task screen, end to end

A small screen with everything an app needs: fixed configuration, services that can be swapped, state the UI reads, auto-save that undoes what fails, and a history of what was saved. Each step uses one library.

## 1. Imports

<<< @/snippets/recipes/full-app.js#imports

## 2. Configuration that can't drift

[DX Central](/central/) holds it. Any later write throws.

<<< @/snippets/recipes/full-app.js#settings

## 3. Services, injected

[DX Bind](/bind/) registers them once. Here `http` is fake and can go offline; in your app it is your API client, and in tests a mock.

<<< @/snippets/recipes/full-app.js#services

## 4. State the screen reads

[DX Data](/data/) holds the task. It reports every change *before* applying it, which is what the next step needs.

<<< @/snippets/recipes/full-app.js#state

## 5. Where it is saved

[DX Save](/save/) needs an object with `set()`, `save()` and, to discard what failed, `revert()`. One per record.

<<< @/snippets/recipes/full-app.js#target

## 6. Auto-save and history

Watch the `task`, trim its title before saving it, and record each saved change. [DX Object](/object/) creates the day's list the first time it is needed.

<<< @/snippets/recipes/full-app.js#history

## 7. Use it

This is all the UI code: assign values.

<<< @/snippets/recipes/full-app.js#run

## The whole file

Run it, then edit it in the playground: try making `http` fail for one field only.

<RunExample id="recipes/full-app" />

::: details Show the complete source
<<< @/snippets/recipes/full-app.js
:::

## What each library saved you

| Without it | With it |
| --- | --- |
| A debounce timer, a queue per record and rollback code | `PersistenceReactive()` |
| `if (!history[day]) history[day] = []` | `history[day].push(...)` |
| A config object anyone could mutate | `$Settings` |
| Imports of concrete services everywhere | `Bind()` |
| Manual change events | `DATAX.on()` |
