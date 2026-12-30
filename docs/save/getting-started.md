# Getting started

## Install

```bash
npm install dx-save-js
```

## 1. Say how changes are heard

Once per application. `PersistenceForm()` returns whatever this function returns, so return the form **and** the data behind it:

<<< @/snippets/save/quick-start.js{4-14}

The one rule: call `onChange` **before** the new value is applied, so the engine can read the previous one. If your system only tells you afterwards, [pass the previous value](/save/frameworks#when-you-only-hear-after-the-change).

## 2. Say where they go

A *target* is any object with `set(property, value)` and `save()`. `save()` must throw (or reject) when it fails.

```js
const article = {
  set(property, value) { /* stage it */ },
  async save() { /* send what was staged; throw if it failed */ },
  revert() { /* optional: forget what was staged */ },
};
```

A Parse object already fits this shape. For a REST API, see [persistence targets](/save/targets).

## 3. Create the form

```js
const { form, values } = PersistenceForm({ target: article }, hooks, delay);
Object.assign(values, loadedRecord); // loading: not an edit
input.addEventListener('input', () => (form.title = input.value)); // an edit
```

Writes through `form` are edits. Writes to `values` are not: use them to load a record, or the form would save it again as soon as it opens.

## 4. See it work

<<< @/snippets/save/quick-start.js

<RunExample id="save/quick-start" />

## When is it saved?

- After `delay` ms without changes (2000 by default).
- If changes never stop, at most 5 × `delay` after the first one.
- Right now, with [`await PersistenceFlush()`](/save/rollback#before-the-page-closes).

A value that ends where it started (`A → B → A`) is not saved.
