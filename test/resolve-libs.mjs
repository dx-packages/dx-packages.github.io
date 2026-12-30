// Makes `import … from 'dx-object-js'` resolve to vendor/ when the examples run in Node.
import { registerHooks } from 'node:module';

const vendor = new URL('../vendor/', import.meta.url);
const PACKAGES = new Set(['dx-object-js', 'dx-save-js', 'dx-data-js', 'dx-central-js', 'dx-bind-js']);

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (PACKAGES.has(specifier)) {
      return { url: new URL(`${specifier}/index.js`, vendor).href, shortCircuit: true };
    }
    return nextResolve(specifier, context);
  },
});
