import { withoutRegionMarkers } from './regions.js';

// Every example in docs/snippets, by id ("object/quick-start").
const files = import.meta.glob('../../../snippets/**/*.js', { query: '?raw', import: 'default', eager: true });

export const SNIPPETS = Object.fromEntries(
  Object.entries(files).map(([path, code]) => [
    path.replace(/^.*\/snippets\//, '').replace(/\.js$/, ''),
    withoutRegionMarkers(code),
  ]),
);
