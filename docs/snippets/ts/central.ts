import { $Central, $Config, $Settings } from 'dx-central-js';

// Declare the shape of the global configurations once.
declare module 'dx-central-js' {
  interface SettingsData {
    api: { url: string; timeout: number };
  }
  interface CentralData {
    theme: { primary: string };
  }
}

$Settings({ api: { url: 'https://api.example.com', timeout: 5000 } });
const url: string = $Settings.api.url;
const color: string = $Central().theme.primary;

// $Config infers its types from what you pass.
const database = $Config({ port: 5432, user: 'admin' });
const port: number = database.port;

// @ts-expect-error read-only
database.port = 1;
// @ts-expect-error read-only, at any depth
$Settings.api.timeout = 1;

// A configuration expanded later is typed by what the call returns.
const base = $Config({ port: 8080 });
const server = base({ protocol: 'https' });
const protocol: string = server.protocol;

console.log(url, color, port, protocol);
