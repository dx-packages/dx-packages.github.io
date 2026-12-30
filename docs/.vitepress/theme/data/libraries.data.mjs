// Build-time data: version, size and repository of each library, read from vendor/.
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { transformSync } from 'esbuild';

const vendor = resolve(dirname(fileURLToPath(import.meta.url)), '../../../../vendor');
const PACKAGES = ['dx-object-js', 'dx-save-js', 'dx-data-js', 'dx-central-js', 'dx-bind-js'];

export default {
  watch: ['../../../../vendor/*/package.json', '../../../../vendor/*/index.js'],
  load() {
    return Object.fromEntries(
      PACKAGES.map((name) => {
        const pkg = JSON.parse(readFileSync(resolve(vendor, name, 'package.json'), 'utf8'));
        const source = readFileSync(resolve(vendor, name, 'index.js'), 'utf8');
        const { code } = transformSync(source, { minify: true, format: 'esm' });
        return [
          name,
          {
            version: pkg.version,
            node: (pkg.engines?.node || '').replace(/^>=/, '').replace(/(\.0)+$/, ''),
            size: `${(gzipSync(code, { level: 9 }).length / 1000).toFixed(1)} kB`,
            repository: pkg.repository?.url?.replace(/^git\+/, '').replace(/\.git$/, ''),
          },
        ];
      }),
    );
  },
};
