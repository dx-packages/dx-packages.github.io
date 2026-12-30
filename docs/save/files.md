# Files and images

List the properties that hold files in `images`, and give the engine a way to upload them. Files are uploaded **before** `set()`, and your database gets what the upload returns.

<<< @/snippets/save/files.js

<RunExample id="save/files" />

## What you can assign

| Value | Meaning |
| --- | --- |
| A `Blob` or `File` | Uploaded as it is. |
| `{ files: input.files }` | The first file of an `<input type="file">`. |
| `{ format: 'png', webPath: url }` | Fetched from the URL, then uploaded. |
| `null` / `undefined` | Removes the file: saved as it is, nothing is uploaded. |

```js
input.addEventListener('change', () => {
  form.avatar = { files: input.files };
});
```

## Web URLs

The image keeps showing while the database gets the uploaded file:

<<< @/snippets/save/web-path.js

<RunExample id="save/web-path" />

A response other than 2xx makes the save of that property fail (and roll back).

## Uploading

```js
PersistenceInternalHandlerSet('Upload', async (fileName, blob) => {
  const body = new FormData();
  body.append('file', blob, fileName); // "avatar.png"
  const response = await fetch('/api/upload', { method: 'POST', body });
  if (!response.ok) throw new Error(`Upload failed (HTTP ${response.status})`);
  return response.json(); // stored as the property value
});
```

Throw on failure: whatever you return is saved. A target with its own `upload(blob, format, property)` method replaces this handler. A property with its own [handler](/save/forms#format-and-validate) is not uploaded: the handler takes care of it.
