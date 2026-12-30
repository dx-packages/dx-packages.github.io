import { $Settings } from 'dx-central-js';

// Once, at startup.
$Settings({
  api: { url: 'https://api.example.com', timeout: 5000 },
  debug: false,
});

// Anywhere: read it like a plain object.
console.log($Settings.api.url, $Settings.debug);
// → https://api.example.com false

// Any write throws, so no module can change it behind your back.
try {
  $Settings.api.timeout = 1;
} catch (error) {
  console.log(error.message);
}
// → Cannot reassign "timeout"

// New keys can still be added, by calling it.
$Settings({ version: '2.0.0' });
console.log($Settings.version);
// → 2.0.0
