/*
 * A small lexer, not a parser: it knows comments, strings, numbers, words and
 * punctuation for each language and nothing about structure. It never drops or
 * reorders a character, so joining the tokens gives the source back.
 */
export type CodeTokenRole =
  | "keyword" | "string" | "number" | "constant" | "comment" | "function" | "operator" | "punctuation"
  | "tag" | "attribute" | "property" | "type" | "variable" | "heading" | "strong" | "emphasis" | "link";

export interface CodeToken {
  text: string;
  role?: CodeTokenRole;
}

export type CodeLanguage =
  | "javascript" | "js" | "typescript" | "ts" | "jsx" | "tsx" | "css" | "html" | "json" | "markdown" | "md"
  | "python" | "py" | "go" | "rust" | "rs" | "sql" | "yaml" | "yml" | "xml" | "bash" | "shell" | "sh"
  | "plaintext" | "text" | "txt" | (string & {});

interface Grammar {
  keywords?: string;
  constants?: string;
  types?: string;
  lineComment?: string[];
  blockComment?: [string, string];
  quotes?: string;
  /** Quote characters whose strings may span lines. */
  multiline?: string;
  ignoreCase?: boolean;
  /** `$name` is a variable. */
  sigil?: boolean;
  mode?: "code" | "markup" | "json" | "css" | "yaml" | "markdown";
}

const C_LIKE = { lineComment: ["//"], blockComment: ["/*", "*/"] as [string, string], quotes: "\"'" };
const SCRIPT: Grammar = {
  ...C_LIKE, quotes: "\"'`", multiline: "`",
  keywords: "as async await break case catch class const continue debugger default delete do else enum export extends finally for from function get if implements import in instanceof interface let new of package private protected public return set static super switch this throw try type typeof var void while with yield declare readonly namespace abstract satisfies keyof infer is",
  constants: "true false null undefined NaN Infinity",
  types: "string number boolean any unknown never object symbol bigint Array Promise Record Partial Map Set Date",
};
const GRAMMARS: Record<string, Grammar> = {
  javascript: SCRIPT,
  css: { mode: "css", blockComment: ["/*", "*/"], quotes: "\"'" },
  html: { mode: "markup" },
  xml: { mode: "markup" },
  json: { mode: "json", quotes: "\"", constants: "true false null" },
  markdown: { mode: "markdown" },
  python: {
    lineComment: ["#"], quotes: "\"'",
    keywords: "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield match case",
    constants: "True False None self",
    types: "int float str bool list dict set tuple bytes object",
  },
  go: {
    ...C_LIKE, quotes: "\"'`", multiline: "`",
    keywords: "break case chan const continue default defer else fallthrough for func go goto if import interface map package range return select struct switch type var",
    constants: "true false nil iota",
    types: "string int int8 int16 int32 int64 uint uint8 uint16 uint32 uint64 float32 float64 bool byte rune error any",
  },
  rust: {
    ...C_LIKE, quotes: "\"",
    keywords: "as async await break const continue crate dyn else enum extern fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait type unsafe use where while",
    constants: "true false None Some Ok Err",
    types: "i8 i16 i32 i64 i128 isize u8 u16 u32 u64 u128 usize f32 f64 bool char str String Vec Option Result Box",
  },
  sql: {
    lineComment: ["--"], blockComment: ["/*", "*/"], quotes: "'\"", ignoreCase: true,
    keywords: "select from where and or not in is as join left right inner outer full cross on group by order having limit offset insert into values update set delete create table alter drop index view primary key foreign references unique default distinct union all case when then else end exists between like asc desc with returning begin commit rollback",
    constants: "null true false",
    types: "int integer bigint smallint text varchar char boolean bool date timestamp timestamptz numeric decimal real float uuid json jsonb serial",
  },
  yaml: { mode: "yaml", lineComment: ["#"], quotes: "\"'", constants: "true false null yes no on off ~" },
  bash: {
    lineComment: ["#"], quotes: "\"'", sigil: true,
    keywords: "if then else elif fi for while until do done case esac in function select return exit export local readonly declare unset source alias echo cd set",
    constants: "true false",
  },
};

const ALIASES: Record<string, string> = {
  js: "javascript", jsx: "javascript", ts: "javascript", tsx: "javascript", typescript: "javascript",
  md: "markdown", py: "python", rs: "rust", yml: "yaml", sh: "bash", shell: "bash",
};

/** Every language name that gets highlighting. Anything else is shown as plain text. */
export const KNOWN_LANGUAGES: readonly string[] = [...Object.keys(GRAMMARS), ...Object.keys(ALIASES)].sort();

/** The grammar a language name uses, or null when it has none. */
export function resolveLanguage(language: CodeLanguage | undefined): string | null {
  const name = (language ?? "").toLowerCase();
  const id = ALIASES[name] ?? name;
  return id in GRAMMARS ? id : null;
}

const sets = new WeakMap<Grammar, { keywords: Set<string>; constants: Set<string>; types: Set<string> }>();
function words(grammar: Grammar) {
  let known = sets.get(grammar);
  if (!known) {
    const set = (list?: string) => new Set(list ? list.split(" ") : []);
    sets.set(grammar, (known = { keywords: set(grammar.keywords), constants: set(grammar.constants), types: set(grammar.types) }));
  }
  return known;
}

const WORD = /[A-Za-z_$][\w$]*/y;
const NUMBER = /(?:0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)[a-zA-Z%]*/y;
const SPACE = /\s+/y;
const OPERATOR = /[+\-*/%=<>!&|^~?:]+/y;
const PUNCTUATION = /[{}()[\];,.@#\\]/y;

type Emit = (text: string, role?: CodeTokenRole) => void;

function at(pattern: RegExp, source: string, index: number): string | null {
  pattern.lastIndex = index;
  return pattern.exec(source)?.[0] ?? null;
}

function quoted(source: string, index: number, quote: string, multiline: boolean): number {
  let i = index + 1;
  while (i < source.length) {
    const char = source[i];
    if (char === "\\") { i += 2; continue; }
    if (char === quote) return i + 1;
    if (char === "\n" && !multiline) return i;
    i++;
  }
  return source.length;
}

function lexCode(source: string, grammar: Grammar, emit: Emit) {
  const known = words(grammar);
  let i = 0;
  while (i < source.length) {
    const char = source[i]!;
    const space = at(SPACE, source, i);
    if (space) { emit(space); i += space.length; continue; }

    const line = grammar.lineComment?.find((start) => source.startsWith(start, i));
    if (line) {
      const end = source.indexOf("\n", i);
      const stop = end < 0 ? source.length : end;
      emit(source.slice(i, stop), "comment"); i = stop; continue;
    }
    if (grammar.blockComment && source.startsWith(grammar.blockComment[0], i)) {
      const end = source.indexOf(grammar.blockComment[1], i + grammar.blockComment[0].length);
      const stop = end < 0 ? source.length : end + grammar.blockComment[1].length;
      emit(source.slice(i, stop), "comment"); i = stop; continue;
    }
    if (grammar.quotes?.includes(char)) {
      const stop = quoted(source, i, char, grammar.multiline?.includes(char) ?? false);
      let role: CodeTokenRole = "string";
      if (grammar.mode === "json" || grammar.mode === "yaml") {
        const after = at(SPACE, source, stop)?.length ?? 0;
        if (source[stop + after] === ":") role = "property";
      }
      emit(source.slice(i, stop), role); i = stop; continue;
    }
    if (grammar.sigil && char === "$") {
      const name = at(/\$(?:\{[^}\n]*\}|[\w@#?*!-]+)/y, source, i);
      if (name) { emit(name, "variable"); i += name.length; continue; }
    }
    if (/\d/.test(char) || (char === "." && /\d/.test(source[i + 1] ?? ""))) {
      const number = at(NUMBER, source, i) ?? char;
      emit(number, "number"); i += number.length; continue;
    }
    const word = at(WORD, source, i);
    if (word) {
      const key = grammar.ignoreCase ? word.toLowerCase() : word;
      const next = source[i + word.length];
      emit(word,
        known.keywords.has(key) ? "keyword"
          : known.constants.has(key) ? "constant"
            : known.types.has(key) ? "type"
              : next === "(" ? "function"
                : /^[A-Z][a-z]/.test(word) && grammar.mode !== "json" ? "type"
                  : undefined);
      i += word.length; continue;
    }
    const operator = at(OPERATOR, source, i);
    if (operator) { emit(operator, "operator"); i += operator.length; continue; }
    if (at(PUNCTUATION, source, i)) { emit(char, "punctuation"); i++; continue; }
    emit(char); i++;
  }
}

function lexMarkup(source: string, emit: Emit) {
  let i = 0;
  while (i < source.length) {
    if (source.startsWith("<!--", i)) {
      const end = source.indexOf("-->", i);
      const stop = end < 0 ? source.length : end + 3;
      emit(source.slice(i, stop), "comment"); i = stop; continue;
    }
    const open = at(/<\/?[A-Za-z!?][\w:.-]*/y, source, i);
    if (!open) {
      const next = source.indexOf("<", i + 1);
      const stop = next < 0 ? source.length : next;
      emit(source.slice(i, stop)); i = stop; continue;
    }
    const bracket = open.startsWith("</") ? 2 : 1;
    emit(open.slice(0, bracket), "punctuation");
    emit(open.slice(bracket), "tag");
    i += open.length;
    while (i < source.length && source[i] !== ">") {
      const char = source[i]!;
      const space = at(SPACE, source, i);
      if (space) { emit(space); i += space.length; continue; }
      if (char === "\"" || char === "'") {
        const stop = quoted(source, i, char, true);
        emit(source.slice(i, stop), "string"); i = stop; continue;
      }
      const name = at(/[^\s=>"'/]+/y, source, i);
      if (name) { emit(name, "attribute"); i += name.length; continue; }
      emit(char, "punctuation"); i++;
    }
    if (i < source.length) { emit(">", "punctuation"); i++; }
  }
}

function lexCss(source: string, emit: Emit) {
  const grammar = GRAMMARS.css!;
  let depth = 0;
  let i = 0;
  while (i < source.length) {
    const char = source[i]!;
    const space = at(SPACE, source, i);
    if (space) { emit(space); i += space.length; continue; }
    if (source.startsWith("/*", i)) {
      const end = source.indexOf("*/", i + 2);
      const stop = end < 0 ? source.length : end + 2;
      emit(source.slice(i, stop), "comment"); i = stop; continue;
    }
    if (grammar.quotes!.includes(char)) {
      const stop = quoted(source, i, char, false);
      emit(source.slice(i, stop), "string"); i = stop; continue;
    }
    if (char === "{") depth++;
    if (char === "}") depth = Math.max(0, depth - 1);
    const rule = at(/@[\w-]+/y, source, i);
    if (rule) { emit(rule, "keyword"); i += rule.length; continue; }
    const hex = at(/#[\da-fA-F]{3,8}\b/y, source, i);
    if (hex && depth > 0) { emit(hex, "number"); i += hex.length; continue; }
    if (/\d/.test(char)) {
      const number = at(NUMBER, source, i) ?? char;
      emit(number, "number"); i += number.length; continue;
    }
    const name = at(/-{0,2}[A-Za-z_][\w-]*/y, source, i);
    if (name) {
      const after = at(SPACE, source, i + name.length)?.length ?? 0;
      const next = source[i + name.length + after];
      emit(name, depth > 0 ? (next === ":" ? "property" : next === "(" ? "function" : undefined) : "tag");
      i += name.length; continue;
    }
    emit(char, "punctuation"); i++;
  }
}

function lexYaml(source: string, emit: Emit) {
  const grammar = GRAMMARS.yaml!;
  for (const [index, line] of source.split("\n").entries()) {
    if (index) emit("\n");
    const key = /^(\s*(?:- )*)([\w.$/-]+)(\s*:)(?=\s|$)/.exec(line);
    if (key) {
      emit(key[1]!);
      emit(key[2]!, "property");
      emit(key[3]!, "punctuation");
      lexCode(line.slice(key[0].length), grammar, emit);
    } else lexCode(line, grammar, emit);
  }
}

function lexMarkdown(source: string, emit: Emit) {
  let fenced = false;
  for (const [index, line] of source.split("\n").entries()) {
    if (index) emit("\n");
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; emit(line, "punctuation"); continue; }
    if (fenced) { emit(line, "string"); continue; }
    if (/^#{1,6}\s/.test(line)) { emit(line, "heading"); continue; }
    if (/^\s*>/.test(line)) { emit(line, "comment"); continue; }
    const pattern = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*|__[^_\n]+__)|(\*[^*\n]+\*|_[^_\n]+_)|(!?\[[^\]\n]*\]\([^)\n]*\))|(^\s*(?:[-*+]|\d+\.)\s)/g;
    let last = 0;
    for (let match = pattern.exec(line); match; match = pattern.exec(line)) {
      if (match.index > last) emit(line.slice(last, match.index));
      emit(match[0], match[1] ? "string" : match[2] ? "strong" : match[3] ? "emphasis" : match[4] ? "link" : "punctuation");
      last = match.index + match[0].length;
    }
    if (last < line.length) emit(line.slice(last));
  }
}

/** Splits source into lines of colored tokens. An unknown language gives one plain token per line. */
export function tokenize(code: string, language?: CodeLanguage): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  const emit: Emit = (text, role) => {
    const parts = text.split("\n");
    parts.forEach((part, index) => {
      if (index) lines.push([]);
      if (!part) return;
      const line = lines[lines.length - 1]!;
      const last = line[line.length - 1];
      if (last && last.role === role) last.text += part;
      else line.push(role ? { text: part, role } : { text: part });
    });
  };
  const id = resolveLanguage(language);
  const grammar = id ? GRAMMARS[id]! : null;
  if (!grammar) emit(code);
  else if (grammar.mode === "markup") lexMarkup(code, emit);
  else if (grammar.mode === "css") lexCss(code, emit);
  else if (grammar.mode === "yaml") lexYaml(code, emit);
  else if (grammar.mode === "markdown") lexMarkdown(code, emit);
  else lexCode(code, grammar, emit);
  return lines;
}
