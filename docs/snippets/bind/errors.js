import { Bind, Registry } from 'dx-bind-js';

Registry({ service: { db: 'postgres://…', cache: 'redis://…' } });

const connect = (url) => {
  if (url.startsWith('postgres')) throw new TypeError('refused connection');
  return { url };
};

// Errors name the namespace and property, and keep the original in "cause".
try {
  Bind({}, { lowerMode: connect });
} catch (error) {
  console.log(error.name, '|', error.cause.message);
  console.log(error.message.includes('"service" > "db"'));
}
// → TypeError | refused connection
// → true

// silent: true logs, skips what failed and binds the rest.
const app = Bind({}, { silent: true, lowerMode: connect });
// ✖ TypeError Namespaces: "service" > "db" binding error: refused connection
console.log(Object.keys(app.service));
// → [ 'cache' ]
