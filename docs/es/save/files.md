# Archivos e imágenes

Indica en `images` qué propiedades contienen archivos y dale al motor una forma de subirlos. Los archivos se suben **antes** de `set()`, y tu base de datos recibe lo que devuelva la subida.

<<< @/snippets/save/files.js

<RunExample id="save/files" />

## Qué puedes asignar

| Valor | Significado |
| --- | --- |
| Un `Blob` o `File` | Se sube tal cual. |
| `{ files: input.files }` | El primer archivo de un `<input type="file">`. |
| `{ format: 'png', webPath: url }` | Se descarga de la URL y se sube. |
| `null` / `undefined` | Quita el archivo: se guarda así, sin subir nada. |

```js
input.addEventListener('change', () => {
  form.avatar = { files: input.files };
});
```

## URLs web

La imagen se sigue mostrando mientras la base de datos recibe el archivo subido:

<<< @/snippets/save/web-path.js

<RunExample id="save/web-path" />

Una respuesta que no sea 2xx hace fallar (y revertir) el guardado de esa propiedad.

## Subir

```js
PersistenceInternalHandlerSet('Upload', async (fileName, blob) => {
  const body = new FormData();
  body.append('file', blob, fileName); // "avatar.png"
  const response = await fetch('/api/upload', { method: 'POST', body });
  if (!response.ok) throw new Error(`Upload failed (HTTP ${response.status})`);
  return response.json(); // se guarda como valor de la propiedad
});
```

Lanza un error si falla: todo lo que devuelvas se guarda. Un destino con su propio método `upload(blob, formato, propiedad)` sustituye a este manejador. Una propiedad con [manejador](/es/save/forms#formatear-y-validar) propio no se sube: se encarga el manejador.
