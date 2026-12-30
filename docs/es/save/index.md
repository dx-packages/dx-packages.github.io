# DX Save

<LibraryHeader lib="save" />

El autoguardado parece sencillo hasta que te toca hacerlo: esperar a que el usuario deje de escribir, no solapar peticiones, deshacer lo que el servidor rechaza sin que ese deshacer dispare otro guardado. DX Save hace todo eso. Tú le das dos cosas:

1. **Cómo se entera de los cambios**: la reactividad de tu framework, o un pequeño proxy.
2. **Adónde van**: cualquier objeto con `set()` y `save()`.

<AutosaveDemo />

## Inicio rápido

<<< @/snippets/save/quick-start.js

<RunExample id="save/quick-start" />

## Lo que hace por ti

| Problema | Qué hace DX Save |
| --- | --- |
| Una petición por cada tecla | Agrupa: 2 s de silencio por defecto, y nunca espera más de 5 veces eso. |
| Dos guardados compitiendo | Los guardados de un destino (y de un objeto) nunca se solapan. |
| Un guardado falla y la pantalla miente | Revierte el valor y conserva lo que se escribió después. |
| La reversión dispara otro guardado | Reconoce sus propias escrituras y las ignora. |
| Hay que subir los archivos antes | La opción `images` los sube y guarda lo que devuelva tu servidor. |
| «¿Se guardó?» | Hooks: `preUpdate`, `updated`, `notUpdated`. |

## Siguiente

- [Primeros pasos](/es/save/getting-started)
- [Errores y reversión](/es/save/rollback)
- [Vue, React y más](/es/save/frameworks)
