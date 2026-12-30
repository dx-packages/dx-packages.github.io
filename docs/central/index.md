# DX Central

<LibraryHeader lib="central" />

Configuration should be written once. DX Central deep-locks what you store: reading is normal, and any write throws an error that names the property.

<CentralDemo />

## Three patterns

| Use | For |
| --- | --- |
| `$Settings` | The one global configuration of your app. |
| `$Config()` | Independent configurations: per server, per tenant, per component. |
| `$Register()` + `$Central()` | A shared registry that modules and plugins contribute to; the first one to register a key wins. |

## Quick start

<<< @/snippets/central/quick-start.js

<RunExample id="central/quick-start" />

## Next

- [$Settings and $Config](/central/settings)
- [$Register and $Central](/central/registry)
- [Recipes](/central/recipes)
