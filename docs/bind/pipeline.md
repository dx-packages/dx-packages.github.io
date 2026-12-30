# The binding pipeline

`Bind(target, options)` works in three levels, and each one can be customized:

| Level | Option | Receives | Typical use |
| --- | --- | --- | --- |
| 1. Target | `upperMode(target, registry)` | What you bind into | Instantiate a class |
| 2. Namespace | `middleMode(namespace, previous)` | Each namespace | Choose or wrap the container |
| 3. Value | `lowerMode(value, previous)` | Each dependency | Create, convert, wrap, log |

<<< @/snippets/bind/pipeline.js

<RunExample id="bind/pipeline" />

## Notes

- `namespaces: [...]` binds only some; without it, all of them.
- `middleMode` wrappers keep their own methods over the ones a class instance inherits. For plain objects, registered keys are written over them: use `lowerMode` to wrap those.
- `lowerMode` also receives arrow functions and classes. Test `/^class\b/` before calling `new`.
- `lowerMode` doesn't receive the methods a class instance inherits.
