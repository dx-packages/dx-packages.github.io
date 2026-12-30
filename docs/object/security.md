# Safety and limits

Auto-vivification is what attackers abuse in "prototype pollution": a path like `__proto__.isAdmin` coming from a request. DX Object blocks it.

<<< @/snippets/object/security.js

<RunExample id="object/security" />

## What is protected

- In every object of the tree, `__proto__`, `constructor` and `prototype` read as `undefined`, and writing or deleting them is dropped and reported.
- `depth` limits how deep ghosts can create (1 to 100, default 10).
- Operations that would fail on a ghost are reported instead of crashing, except the ones JavaScript forces to fail (`Object.freeze` and `Object.defineProperty`).

## What is yours to do

- When you turn text into a path (`"a.b.c".split('.')`), **refuse those three keys before walking it**, as in [the form recipe](/object/recipes#form-fields-into-a-nested-object).

  The protection covers the objects of the tree. Strings, numbers, functions and what hangs from frozen data are handed out as they are: in `form.name.__proto__`, `form.name` is a plain string, and writing there would reach every string of the program.
- Validate values: DX Object creates paths, it does not check types.
- Lower `depth` when the paths come from outside.

For configuration that must not change at all, see [DX Central](/central/).
