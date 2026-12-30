import { $Central, $Register } from 'dx-central-js';

$Register({ appName: 'Acme', greeting: 'Hi' });

// Pass a function: the registry keys it lacks are added to the function itself.
function welcome(user) {
  return `${welcome.greeting} ${user}, this is ${welcome.appName}`;
}
welcome.greeting = 'Hello'; // what it already has wins

const view = $Central(welcome);
console.log(view('Ana'));
// → Hello Ana, this is Acme
console.log(welcome.appName);
// → Acme
