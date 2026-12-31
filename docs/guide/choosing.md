# Which library do I need?

## Start from what you want to do

| I want to… | Use | Read |
| --- | --- | --- |
| Build a nested object from form fields or an API, without checking each level | DX Object | [Auto-vivification](/object/auto-vivification) |
| Know exactly what changed, and where | DX Object | [Observing changes](/object/observing) |
| Auto-save a form as the user types | DX Save | [Getting started](/save/getting-started) |
| Auto-save any record of a store, without a form | DX Save | [Watching your records](/save/entities) |
| Undo a change on screen when the server rejects it | DX Save | [Errors and rollback](/save/rollback) |
| Upload the files of a form before saving it | DX Save | [Files and images](/save/files) |
| Validate or veto changes to shared state | DX Data | [DATAX store](/data/datax) |
| Use one store from Vue, React or Angular | DX Data | [Framework adapters](/data/adapters) |
| Keep the configuration from being changed at runtime | DX Central | [$Settings and $Config](/central/settings) |
| Let plugins add settings without overriding the core's | DX Central | [$Register and $Central](/central/registry) |
| Give classes their services without importing them | DX Bind | [The registry](/bind/registry) |
| Replace real services with mocks in tests | DX Bind | [Recipes](/bind/recipes) |

## When they are not the right tool

Saying no early saves you a migration later.

- **DX Object** observes an object; it doesn't render anything. If your framework already tracks deep changes (Vue's `reactive`, Svelte, MobX), you only need DX Object for creating nested paths and for reporting each change with its path. The two work together: see [the Vue recipe](/object/recipes#use-it-with-vue).
- **DX Save** saves edits while the app is open. It is not an offline queue or a sync engine: an edit that fails is undone, not retried later.
- **DX Data** is one store for the whole application. On a server it is shared by every request, so don't keep per-user data in it.
- **DX Central** freezes what you store. It is for configuration and shared constants, not for state that changes.
- **DX Bind** copies registered values into your objects. It is deliberately small: no scopes, lifetimes or decorators. If you need those, use a full dependency injection container.

## Combinations that work well

- **DX Save + DX Data**: auto-save any object of the store. [How](/save/entities#with-dx-data)
- **DX Central + DX Bind**: inject the configuration where it is used. [How](/bind/recipes#inject-dx-central-settings)
- **The libraries together**: [a task screen, end to end](/guide/full-app).
