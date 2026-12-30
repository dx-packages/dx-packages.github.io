// A tiny JavaScript highlighter for the playground editor and the home page, where
// code changes while you look at it and the build-time highlighter can't help.

const TOKENS =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'?|"(?:\\.|[^"\\\n])*"?|`(?:\\.|[^`\\])*`?)|\b(import|from|export|default|as|const|let|var|function|return|if|else|for|of|in|while|new|class|extends|static|this|super|await|async|try|catch|finally|throw|typeof|instanceof|delete|switch|case|break|continue)\b|\b(true|false|null|undefined|\d[\d_]*(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()/g;

const CLASSES = [null, 'comment', 'string', 'keyword', 'constant', 'function'];

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function highlight(code) {
  let html = '';
  let last = 0;
  for (const match of code.matchAll(TOKENS)) {
    const kind = match.findIndex((group, index) => index > 0 && group !== undefined);
    html += escapeHtml(code.slice(last, match.index));
    html += `<span class="tok-${CLASSES[kind]}">${escapeHtml(match[0])}</span>`;
    last = match.index + match[0].length;
  }
  return html + escapeHtml(code.slice(last));
}
