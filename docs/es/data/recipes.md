# Recetas

## Un carrito con reglas de stock

Una regla que vale para todas las pantallas que tocan el carrito:

<<< @/snippets/data/recipe-cart.js

<RunExample id="data/recipe-cart" />

## Preferencias que se recuerdan

<<< @/snippets/data/recipe-persist.js

<RunExample id="data/recipe-persist" />

## Una *signal* para JavaScript puro

Un adaptador con `subscribe()` basta para repintar partes de una página sin framework:

<<< @/snippets/data/adapter.js

<RunExample id="data/adapter" />

## Guardarlo en el servidor

[DX Save](/es/save/entities#con-dx-data) puede vigilar propiedades de DATAX y autoguardarlas, deshaciendo lo que falle.
