# Recipes

## A cart with stock rules

One rule that applies to every screen that touches the cart:

<<< @/snippets/data/recipe-cart.js

<RunExample id="data/recipe-cart" />

## Preferences that are remembered

<<< @/snippets/data/recipe-persist.js

<RunExample id="data/recipe-persist" />

## A signal for plain JavaScript

An adapter with `subscribe()` is enough to repaint parts of a page without a framework:

<<< @/snippets/data/adapter.js

<RunExample id="data/adapter" />

## Save it to the server

[DX Save](/save/entities#with-dx-data) can watch DATAX properties and auto-save them, undoing what fails.
