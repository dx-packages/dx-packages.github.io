import { $Config } from 'dx-central-js';

const config = $Config({ api: { timeout: 5000 }, tags: ['a'] });

const mistakes = [
  () => (config.api.timeout = 1), //           overwrite
  () => (config.api.retries = 3), //           add by assignment
  () => delete config.api, //                  delete
  () => config.tags.push('b'), //              mutate a list
  () => config({ api: { timeout: 1 } }), //    add a key that exists
  () => $Config({ startedAt: new Date(0) }), // a value that can't be locked
  () => $Config(undefined), //                 not an object
];

for (const mistake of mistakes) {
  try {
    mistake();
  } catch (error) {
    console.log(error.message);
  }
}
// → Cannot reassign "timeout"
// → Set with Config({ "retries": 3 })
// → Can't delete "api"
// → Set with Config({ "1": b })
// → Cannot reassign "api"."timeout"
// → Unsupported value type "[object Date]" at "startedAt"
// → Config expects an object, received "[object Undefined]"
