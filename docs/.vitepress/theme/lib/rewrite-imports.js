// Examples are real ES modules (the tests import them as they are). The playground runs
// them inside a function, where `import` is not allowed, so each one becomes a lookup.

const IMPORT =
  /^[ \t]*import\s+(?:([\w$]+)\s*(?:,\s*)?)?(?:\*\s*as\s+([\w$]+)|\{([^}]*)\})?\s*(?:from\s*)?(['"])([^'"\n]+)\4\s*;?[ \t]*(?:\/\/[^\n]*)?$/gm;

/** Turns `import` statements into reads of `__modules`; `__missing` reports unknown ones. */
export function rewriteImports(code) {
  let count = 0;
  return code.replace(IMPORT, (_match, defaultName, namespace, named, _quote, source) => {
    const id = `__import${count++}`;
    let out = `const ${id} = __modules[${JSON.stringify(source)}] ?? __missing(${JSON.stringify(source)});`;
    if (defaultName) out += ` const ${defaultName} = ${id}.default;`;
    if (namespace) out += ` const ${namespace} = ${id};`;
    if (named?.trim()) out += ` const {${named.replace(/([\w$]+)\s+as\s+([\w$]+)/g, '$1: $2')}} = ${id};`;
    return out;
  });
}
