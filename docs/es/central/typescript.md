# TypeScript

`$Config` deduce sus tipos del objeto. Para las globales, declara su forma una vez con *module augmentation*.

<<< @/snippets/ts/central.ts

## Notas

- Los valores se tipan como `readonly` en profundidad: escribirlos es un error de compilación además de en ejecución.
- Una configuración ampliada después se tipa con lo que devuelve esa llamada, no con la variable original.
