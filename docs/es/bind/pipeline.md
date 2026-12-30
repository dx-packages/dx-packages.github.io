# La cadena de enlace

`Bind(destino, opciones)` trabaja en tres niveles, y cada uno se puede personalizar:

| Nivel | Opción | Recibe | Uso típico |
| --- | --- | --- | --- |
| 1. Destino | `upperMode(destino, registro)` | Donde vas a enlazar | Instanciar una clase |
| 2. Espacio de nombres | `middleMode(espacio, anterior)` | Cada espacio | Elegir o envolver el contenedor |
| 3. Valor | `lowerMode(valor, anterior)` | Cada dependencia | Crear, convertir, envolver, mostrar en consola |

<<< @/snippets/bind/pipeline.js

<RunExample id="bind/pipeline" />

## Notas

- `namespaces: [...]` enlaza solo algunos; sin ella, todos.
- Los envoltorios de `middleMode` conservan sus métodos frente a los que hereda una instancia de clase. En objetos normales, las claves registradas se escriben encima: usa `lowerMode` para envolverlas.
- `lowerMode` también recibe funciones flecha y clases. Comprueba `/^class\b/` antes de usar `new`.
- `lowerMode` no recibe los métodos que hereda una instancia de clase.
