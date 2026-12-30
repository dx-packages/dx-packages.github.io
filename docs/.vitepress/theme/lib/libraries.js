// The five libraries, shared by the theme components and the site configuration.
// Versions and sizes are not here: they are read from vendor/ at build time.

export const LIBRARIES = [
  {
    id: 'object',
    pkg: 'dx-object-js',
    name: 'DX Object',
    color: '#0065ca',
    colorDark: '#6fb4ff',
    en: {
      tagline: 'Write to any nested path. The missing objects are created for you.',
      short: 'Auto-vivification and deep change tracking',
    },
    es: {
      tagline: 'Escribe en cualquier ruta anidada. Los objetos que faltan se crean solos.',
      short: 'Autocreación y seguimiento profundo de cambios',
    },
  },
  {
    id: 'save',
    pkg: 'dx-save-js',
    name: 'DX Save',
    color: '#c6460c',
    colorDark: '#ff9a57',
    en: {
      tagline: 'Auto-save that debounces, keeps order and rolls back failures for you.',
      short: 'Auto-save with optimistic UI and rollback',
    },
    es: {
      tagline: 'Autoguardado que agrupa, respeta el orden y revierte los fallos por ti.',
      short: 'Autoguardado con UI optimista y reversión',
    },
  },
  {
    id: 'data',
    pkg: 'dx-data-js',
    name: 'DX Data',
    color: '#0b7f86',
    colorDark: '#4fd1d9',
    en: {
      tagline: 'A reactive store with interceptors that fits vanilla JS, Angular, Vue or React.',
      short: 'Reactive state with interceptors',
    },
    es: {
      tagline: 'Un estado reactivo con interceptores que encaja en JS puro, Angular, Vue o React.',
      short: 'Estado reactivo con interceptores',
    },
  },
  {
    id: 'central',
    pkg: 'dx-central-js',
    name: 'DX Central',
    color: '#6247c9',
    colorDark: '#ae9cff',
    en: {
      tagline: 'Configuration that is written once and can never be tampered with.',
      short: 'Immutable, prototype-safe configuration',
    },
    es: {
      tagline: 'Configuración que se escribe una vez y que nadie puede alterar.',
      short: 'Configuración inmutable y segura',
    },
  },
  {
    id: 'bind',
    pkg: 'dx-bind-js',
    name: 'DX Bind',
    color: '#27794a',
    colorDark: '#5fd08f',
    en: {
      tagline: 'Put your services on any object, function or class, without a framework.',
      short: 'Framework-free dependency injection',
    },
    es: {
      tagline: 'Pon tus servicios en cualquier objeto, función o clase, sin framework.',
      short: 'Inyección de dependencias sin framework',
    },
  },
];

export const libraryById = (id) => LIBRARIES.find((library) => library.id === id);
