import { Bind, Registry } from 'dx-bind-js';

class Logger {
  log(message) {
    console.log('[app]', message);
  }
}

// 1. Register your dependencies once, grouped by namespace.
Registry({
  service: { logger: new Logger() },
  config: { apiUrl: 'https://api.example.com' },
});

// 2. Bind them to any object…
const component = Bind({}, { namespaces: ['service', 'config'] });
component.service.logger.log(component.config.apiUrl);
// → [app] https://api.example.com

// …or to an instance, from its constructor.
class Page {
  constructor() {
    Bind(this); // every namespace
    this.service.logger.log('page ready');
  }
}
new Page();
// → [app] page ready
