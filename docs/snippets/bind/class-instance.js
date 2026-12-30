import { Bind, Registry } from 'dx-bind-js';

class Http {
  base = 'https://api.example.com';
  get(path) {
    return `GET ${this.base}${path}`;
  }
}
const http = new Http();
Registry({ http }); // an instance can be a namespace

const page = Bind({});
const { get } = page.http; // methods stay bound to the instance
console.log(get('/users'));
// → GET https://api.example.com/users

// Own properties were copied when binding; methods read the live instance.
http.base = 'https://v2.example.com';
console.log(page.http.base);
// → https://api.example.com
console.log(get('/users'));
// → GET https://v2.example.com/users

// Need the instance itself? Return it from middleMode.
const same = Bind({}, { namespaces: ['http'], middleMode: (source) => source });
console.log(same.http === http);
// → true
