import { $Config } from 'dx-central-js';

const DEFAULTS = { retries: 3, timeout: 5000, headers: { accept: 'application/json' } };

// The caller's options win, the defaults fill the gaps, and nothing changes afterwards.
function createClient(options = {}) {
  const config = $Config({
    ...DEFAULTS,
    ...options,
    headers: { ...DEFAULTS.headers, ...options.headers },
  });
  const get = (url) => console.log(`GET ${url} (timeout ${config.timeout}, retries ${config.retries})`);
  return { config, get };
}

const client = createClient({ timeout: 1000, headers: { authorization: 'Bearer 123' } });
client.get('/orders');
// → GET /orders (timeout 1000, retries 3)
console.log({ ...client.config.headers });
// → { accept: 'application/json', authorization: 'Bearer 123' }

try {
  client.config.headers.authorization = 'other';
} catch (error) {
  console.log(error.message);
}
// → Cannot reassign "authorization"
console.log(DEFAULTS.timeout); // the defaults are untouched
// → 5000
