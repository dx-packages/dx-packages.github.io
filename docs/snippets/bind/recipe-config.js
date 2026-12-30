import { Bind, Registry } from 'dx-bind-js';
import { $Settings } from 'dx-central-js';

$Settings({ name: 'Acme', api: { url: 'https://api.example.com' } });

// $Settings is a function, so "name" would be left out: register a copy.
Registry({ config: { ...$Settings } });

const app = Bind({});
console.log(app.config.name, app.config.api.url);
// → Acme https://api.example.com

// The values are still the locked ones from $Settings.
try {
  app.config.api.url = 'x';
} catch (error) {
  console.log(error.message);
}
// → Cannot reassign "url"
