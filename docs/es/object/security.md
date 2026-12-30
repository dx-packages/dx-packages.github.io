# Seguridad y límites

La autocreación es justo lo que se aprovecha en la «contaminación de prototipos»: una ruta como `__proto__.isAdmin` llegada en una petición. DX Object la bloquea.

<<< @/snippets/object/security.js

<RunExample id="object/security" />

## Qué está protegido

- En todos los objetos del árbol, `__proto__`, `constructor` y `prototype` se leen como `undefined`, y escribirlos o borrarlos se descarta y se notifica.
- `depth` limita hasta dónde pueden crear los fantasmas (de 1 a 100; 10 por defecto).
- Las operaciones que fallarían sobre un fantasma se notifican en vez de romper, salvo las que JavaScript obliga a que fallen (`Object.freeze` y `Object.defineProperty`).

## Lo que te toca a ti

- Cuando conviertas texto en una ruta (`"a.b.c".split('.')`), **rechaza esas tres claves antes de recorrerla**, como en [la receta de formularios](/es/object/recipes#campos-de-formulario-a-un-objeto-anidado).

  La protección cubre los objetos del árbol. Los textos, los números, las funciones y lo que cuelga de datos congelados se entregan tal cual: en `form.name.__proto__`, `form.name` es un texto normal, y escribir ahí afectaría a todos los textos del programa.
- Valida los valores: DX Object crea rutas, no comprueba tipos.
- Baja `depth` cuando las rutas vengan de fuera.

Para configuración que no debe cambiar nunca, mira [DX Central](/es/central/).
