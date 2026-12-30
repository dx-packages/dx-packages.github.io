// `// #region name` lines let a page import a part of an example. Readers of the
// whole example don't need to see them.
export const withoutRegionMarkers = (code) =>
  code.replace(/\r\n/g, '\n').replace(/^[ \t]*\/\/ #(?:end)?region\b.*\n/gm, '');
