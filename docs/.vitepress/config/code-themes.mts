// The colors of the code: quiet tones that go with the neutral palette of the site.
// theme.css has the same ones as `--tok-*`, for the demos and the playground.
const LIGHT = {
  text: '#2b2b28', background: '#f6f6f3', comment: '#6a6a61', string: '#4f6b2a',
  keyword: '#3d5f86', constant: '#8a5a1c', name: '#1d1d1b', type: '#71507e',
};

const DARK = {
  text: '#dddcd5', background: '#10100f', comment: '#9a998e', string: '#b2c487',
  keyword: '#9dbad8', constant: '#dcb381', name: '#f3f1ea', type: '#c9add4',
};

function theme(name: string, type: 'light' | 'dark', colors: typeof LIGHT) {
  const rule = (scope: string[], foreground: string, fontStyle?: string) => ({ scope, settings: { foreground, fontStyle } });
  return {
    name,
    type,
    colors: { 'editor.background': colors.background, 'editor.foreground': colors.text },
    settings: [
      { settings: { foreground: colors.text, background: colors.background } },
      rule(['comment', 'punctuation.definition.comment'], colors.comment),
      rule(['string', 'punctuation.definition.string', 'constant.other.symbol'], colors.string),
      rule(['keyword', 'storage', 'keyword.operator.new', 'keyword.operator.expression', 'variable.language', 'entity.name.tag'], colors.keyword),
      rule(['keyword.operator', 'punctuation', 'meta.brace', 'meta.template.expression'], colors.text),
      rule(['constant', 'constant.numeric', 'constant.language', 'support.constant'], colors.constant),
      rule(['entity.name.function', 'support.function'], colors.name, 'bold'),
      rule(['entity.name.type', 'entity.other.inherited-class', 'support.type', 'support.class', 'entity.other.attribute-name'], colors.type),
      rule(['support.type.property-name', 'meta.object-literal.key'], colors.text),
    ],
  };
}

export const codeThemes = { light: theme('dx-light', 'light', LIGHT), dark: theme('dx-dark', 'dark', DARK) };
