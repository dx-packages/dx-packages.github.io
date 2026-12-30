# Primeros pasos

## Instalar

```bash
npm install dx-save-js
```

## 1. Di cómo se entera de los cambios

Una vez por aplicación. `PersistenceForm()` devuelve lo que devuelva esta función, así que devuelve el formulario **y** los datos que hay detrás:

<<< @/snippets/save/quick-start.js{4-14}

La única regla: llama a `onChange` **antes** de aplicar el nuevo valor, para que el motor pueda leer el anterior. Si tu sistema solo avisa después, [pásale el valor anterior](/es/save/frameworks#cuando-solo-te-enteras-despues-del-cambio).

## 2. Di adónde van

Un *destino* es cualquier objeto con `set(propiedad, valor)` y `save()`. `save()` debe lanzar un error (o rechazar su promesa) cuando falle.

```js
const article = {
  set(property, value) { /* prepáralo */ },
  async save() { /* envía lo preparado; lanza un error si falla */ },
  revert() { /* opcional: olvida lo preparado */ },
};
```

Un objeto de Parse ya tiene esa forma. Para una API REST, mira [destinos de guardado](/es/save/targets).

## 3. Crea el formulario

```js
const { form, values } = PersistenceForm({ target: article }, hooks, delay);
Object.assign(values, registroCargado); // cargar: no es una edición
input.addEventListener('input', () => (form.title = input.value)); // una edición
```

Escribir a través de `form` es editar. Escribir en `values` no: úsalo para cargar un registro, o el formulario lo guardaría de nuevo al abrirse.

## 4. Míralo funcionar

<<< @/snippets/save/quick-start.js

<RunExample id="save/quick-start" />

## ¿Cuándo se guarda?

- Tras `delay` ms sin cambios (2000 por defecto).
- Si los cambios no paran, como mucho 5 × `delay` después del primero.
- Ahora mismo, con [`await PersistenceFlush()`](/es/save/rollback#antes-de-cerrar-la-pagina).

Un valor que termina donde empezó (`A → B → A`) no se guarda.
