import { Bind, Registry } from 'dx-bind-js';

class AuthService {
  login(user: string) {
    return `welcome ${user}`;
  }
}

Registry({
  service: { auth: new AuthService() },
  config: { apiUrl: 'https://api.example.com' },
});

export class UserPage {
  // "declare": only for the type checker, Bind() creates the properties.
  // A normal field (service!: …) could overwrite them in a subclass.
  declare service: { auth: AuthService };
  declare config: { apiUrl: string };

  constructor() {
    Bind(this, { namespaces: ['service', 'config'] });
  }

  greet(user: string) {
    return `${this.service.auth.login(user)} at ${this.config.apiUrl}`;
  }
}
