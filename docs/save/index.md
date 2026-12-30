# DX Save

<LibraryHeader lib="save" />

Auto-save sounds simple until you handle it: wait until the user stops typing, don't overlap requests, undo what the server refuses, without the undo triggering another save. DX Save does all of that. You give it two things:

1. **How changes are heard**: your framework's reactivity, or a tiny proxy.
2. **Where they go**: any object with `set()` and `save()`.

<AutosaveDemo />

## Quick start

<<< @/snippets/save/quick-start.js

<RunExample id="save/quick-start" />

## What it does for you

| Problem | What DX Save does |
| --- | --- |
| A request per keystroke | Debounces: 2 s of quiet by default, and never waits longer than 5× that. |
| Two saves racing each other | Saves of one target (and of one object) never overlap. |
| A failed save leaves the screen lying | Rolls the value back, and keeps whatever was typed after it. |
| The rollback triggers a new save | Its own writes are recognised and ignored. |
| Files have to be uploaded first | The `images` option uploads them and saves what your server returns. |
| "Was it saved?" | Hooks: `preUpdate`, `updated`, `notUpdated`. |

## Next

- [Getting started](/save/getting-started)
- [Errors and rollback](/save/rollback)
- [Vue, React and more](/save/frameworks)
