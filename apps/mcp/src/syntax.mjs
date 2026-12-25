import { createRequire } from 'node:module';
import path from 'node:path';

const SCRIPT = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.mts', '.cts']);
const STYLE = new Set(['.css', '.scss', '.less', '.pcss', '.postcss']);
const MAX_PER_FILE = 5;

let typescript;
try {
  const found = createRequire(import.meta.url)('typescript');
  if (typeof found.createSourceFile === 'function') typescript = found;
} catch { /* reported as a notice */ }

const position = (text, offset) => {
  const before = text.slice(0, offset);
  const line = before.split('\n').length;
  return { line, column: offset - before.lastIndexOf('\n') };
};

// Parsing alone, with no program: the parser lists what it could not read. null when it cannot say.
function scriptErrors(file, text) {
  try {
    const parsed = typescript.createSourceFile(file, text, typescript.ScriptTarget.Latest, false);
    if (!Array.isArray(parsed.parseDiagnostics)) return null;
    return parsed.parseDiagnostics.map(diagnostic => ({ file, ...position(text, diagnostic.start ?? 0), message: typescript.flattenDiagnosticMessageText(diagnostic.messageText, ' ') }));
  } catch {
    return null;
  }
}

// A stylesheet is read as blocks, so what breaks the check is a block, string or comment that never closes.
function styleErrors(file, text, lineComments) {
  const errors = [];
  const open = [];
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '/' && text[index + 1] === '*') {
      const end = text.indexOf('*/', index + 2);
      if (end === -1) { errors.push({ file, ...position(text, index), message: 'This comment is never closed.' }); break; }
      index = end + 1;
    } else if (lineComments && character === '/' && text[index + 1] === '/' && (index === 0 || /[\s;{}]/u.test(text[index - 1]))) {
      const end = text.indexOf('\n', index);
      if (end === -1) break;
      index = end;
    } else if (character === '"' || character === "'") {
      let end = index + 1;
      while (end < text.length && text[end] !== character && text[end] !== '\n') end += text[end] === '\\' ? 2 : 1;
      if (text[end] !== character) errors.push({ file, ...position(text, index), message: 'This string is never closed.' });
      index = end;
    } else if (character === '{') open.push(index);
    else if (character === '}' && open.pop() === undefined) errors.push({ file, ...position(text, index), message: 'This } closes no block.' });
  }
  for (const index of open) errors.push({ file, ...position(text, index), message: 'This { is never closed.' });
  return errors;
}

/** Syntax errors of the scripts and stylesheets among the files. Markup is not parsed, so it is never reported. */
export function syntaxErrors(files) {
  const errors = [];
  let unread = false;
  for (const { path: file, text } of files) {
    const extension = path.posix.extname(String(file).replace(/\\/gu, '/')).toLowerCase();
    let found = [];
    if (SCRIPT.has(extension)) {
      found = typescript ? scriptErrors(file, text) : null;
      if (!found) unread = true;
    } else if (STYLE.has(extension)) found = styleErrors(file, text, extension === '.scss' || extension === '.less');
    errors.push(...(found ?? []).sort((a, b) => a.line - b.line || a.column - b.column).slice(0, MAX_PER_FILE));
  }
  return { errors, notices: unread ? ['The TypeScript parser could not read the scripts, so their syntax was not verified.'] : [] };
}
