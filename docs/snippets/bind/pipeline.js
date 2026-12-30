import { Bind, Registry } from 'dx-bind-js';

class Auth {
  constructor() {
    console.log('new Auth()');
  }
  login(user) {
    return `welcome ${user}`;
  }
}

Registry({ service: { auth: Auth, retries: '3' } });

const isClass = (value) =>
  typeof value === 'function' && /^class\b/.test(Function.prototype.toString.call(value));

const app = Bind(class App {}, {
  // 1. The target: turn the class into an instance.
  upperMode: (Target) => new Target(),
  // 2. Each namespace: choose the container the values go into.
  middleMode: (source) => {
    console.log('namespace with', Object.keys(source));
    return {};
  },
  // 3. Each value: create the classes, convert the rest.
  lowerMode: (value) => (isClass(value) ? new value() : Number(value)),
});
// → namespace with [ 'auth', 'retries' ]
// → new Auth()

console.log(app.service.auth.login('Ana'), app.service.retries + 1);
// → welcome Ana 4
