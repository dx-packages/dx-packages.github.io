import { $Config } from 'dx-central-js';

const config = $Config({ port: 80 });

// A call is all or nothing: one conflict and none of its keys are stored.
try {
  config({ host: 'localhost', port: 81 });
} catch (error) {
  console.log(error.message);
}
// → Cannot reassign "port"
console.log({ ...config });
// → { port: 80 }
