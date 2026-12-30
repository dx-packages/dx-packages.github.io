import { $Settings } from 'dx-central-js';

// process.env in Node, import.meta.env with Vite. A plain object here.
const env = { API_URL: 'https://api.example.com', TIMEOUT: '8000' };

// Fail at startup, not on the first request that needs it.
function required(name) {
  if (!env[name]) throw new Error(`Missing environment variable ${name}`);
  return env[name];
}

$Settings({
  api: { url: required('API_URL'), timeout: Number(env.TIMEOUT ?? 5000) },
  production: env.NODE_ENV === 'production',
});

console.log({ ...$Settings.api }, $Settings.production);
// → { url: 'https://api.example.com', timeout: 8000 } false

try {
  required('API_KEY');
} catch (error) {
  console.log(error.message);
}
// → Missing environment variable API_KEY
