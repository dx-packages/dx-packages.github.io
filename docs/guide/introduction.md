# Why DX Packages

DX Packages is a set of small JavaScript libraries. Each one removes a chore that shows up in almost every app:

| The chore | Library | In one line |
| --- | --- | --- |
| `if (!data.user) data.user = {}` before every write | [DX Object](/object/) | Write any depth; the missing levels are created. |
| Debouncing auto-saves, keeping them in order and undoing the ones that fail | [DX Save](/save/) | Assign a value; it is saved, or rolled back if it can't be. |
| Shared state that reacts to changes, in any framework | [DX Data](/data/) | A store whose properties you can watch, validate and veto. |
| Configuration that somebody changes at runtime | [DX Central](/central/) | Write once, read everywhere; any other write throws. |
| Wiring services into classes and objects | [DX Bind](/bind/) | Register once, bind where needed, swap in tests. |

## What they have in common

- **Zero dependencies.** Installing one installs one package.
- **ESM with TypeScript declarations.** Plain `import`, tree-shakeable, typed.
- **Framework-agnostic.** They work in plain JavaScript, Node.js, Vue, React, Angular and others. Where a framework needs a small adapter, you'll find it here.
- **Loud failures.** A blocked write or a failed save tells you which property and why.

## They work alone, and together

You can adopt a single one without knowing about the rest. When you use several, they fit: DX Save can watch DX Data, DX Central settings can be injected with DX Bind, and DX Object can keep a log without any bookkeeping code. [The tutorial](/guide/full-app) builds a small screen with the libraries working together.

## How to read these docs

Every library has the same shape: an **overview** with a live demo, **guides** with examples from real apps, the **API reference**, and **troubleshooting**.

Examples show their output in comments:

```js
console.log('hello'); // → hello        (logged)
// ⚠ a warning the library printed
// ✖ an error the library printed
```

Examples with a **Run** button execute in your browser with the real library, and you can edit them in the [playground](/playground). The test suite of this site runs each of them and compares what they print with those comments.

## Next

- [Which library do I need?](/guide/choosing)
- [Installation and compatibility](/guide/installation)
