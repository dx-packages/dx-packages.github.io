import { $Config } from 'dx-central-js';

// Independent configurations, for when "global" is too much.
const server = $Config({ port: 8080, host: 'localhost' });
const database = $Config({ port: 5432, user: 'admin' });
console.log(server.port, database.port);
// → 8080 5432

server({ protocol: 'https' }); // add keys by calling it
// A configuration is a function: spread it to print it or to pass it on.
console.log({ ...server });
// → { port: 8080, host: 'localhost', protocol: 'https' }
console.log(JSON.stringify(database));
// → {"port":5432,"user":"admin"}

// What you pass in is copied: later changes to the source don't reach it.
const source = { retries: 3 };
const client = $Config(source);
source.retries = 99;
console.log(client.retries);
// → 3
