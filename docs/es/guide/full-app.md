# Una pantalla de tareas, de principio a fin

Una pantalla pequeña con todo lo que una aplicación necesita: configuración fija, servicios intercambiables, estado que la interfaz lee, autoguardado que deshace lo que falla y un historial de lo guardado. Cada paso usa una librería.

## 1. Importaciones

<<< @/snippets/recipes/full-app.js#imports

## 2. Configuración que no se desvía

La guarda [DX Central](/es/central/). Cualquier escritura posterior lanza un error.

<<< @/snippets/recipes/full-app.js#settings

## 3. Servicios inyectados

[DX Bind](/es/bind/) los registra una vez. Aquí `http` es de mentira y puede quedarse sin conexión; en tu aplicación es tu cliente de la API, y en las pruebas un mock.

<<< @/snippets/recipes/full-app.js#services

## 4. El estado que lee la pantalla

[DX Data](/es/data/) guarda la tarea. Avisa de cada cambio *antes* de aplicarlo, que es justo lo que necesita el paso siguiente.

<<< @/snippets/recipes/full-app.js#state

## 5. Dónde se guarda

[DX Save](/es/save/) necesita un objeto con `set()`, `save()` y, para descartar lo que falló, `revert()`. Uno por registro.

<<< @/snippets/recipes/full-app.js#target

## 6. Autoguardado e historial

Vigila `task`, limpia su título antes de guardarlo y anota cada cambio guardado. [DX Object](/es/object/) crea la lista del día la primera vez que hace falta.

<<< @/snippets/recipes/full-app.js#history

## 7. Úsalo

Este es todo el código de la interfaz: asignar valores.

<<< @/snippets/recipes/full-app.js#run

## El archivo completo

Ejecútalo y edítalo en el playground: prueba a que `http` falle solo para un campo.

<RunExample id="recipes/full-app" />

::: details Ver el código completo
<<< @/snippets/recipes/full-app.js
:::

## Lo que te ahorró cada librería

| Sin ella | Con ella |
| --- | --- |
| Un temporizador de espera, una cola por registro y código de reversión | `PersistenceReactive()` |
| `if (!history[day]) history[day] = []` | `history[day].push(...)` |
| Un objeto de configuración que cualquiera podía mutar | `$Settings` |
| Importar servicios concretos por todas partes | `Bind()` |
| Eventos de cambio a mano | `DATAX.on()` |
