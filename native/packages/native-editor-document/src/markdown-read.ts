/* Markdown in. */
import { fromHTML, readUnknownBlock, tagMarks } from "./html";
import { tokenizeHtml } from "./html-tokens";
import { normalizeMarks } from "./marks";
import { createBlock, createBlockId } from "./model";
import { isSafeLinkUrl, safeImageSource } from "./safe-url";
import { MAX_INDENT, type EditorBlock, type EditorBlockType, type EditorCalloutTone, type EditorMark, type EditorText, type EditorValue } from "./types";

const INLINE = /\\([!-/:-@[-`{-~])|(`+)(?!`)([^\n]*?[^`\n])\2(?!`)|\*\*(?=\S)([\s\S]+?)(?<=\S)\*\*|__(?=\S)([\s\S]+?)(?<=\S)__|~~(?=\S)([\s\S]+?)(?<=\S)~~|\*(?=\S)([^*]+?)(?<=\S)\*|(?<![A-Za-z0-9])_(?=\S)([^_]+?)(?<=\S)_(?![A-Za-z0-9])|\[((?:\\.|[^\]\\])*)\]\(([^)\s]*)\)|<br\s*\/?>|<([a-z]+)(\s[^<>]*)?>/gi;
const INLINE_TAGS = /^(u|ins|mark|span|s|del|strike|b|strong|i|em|code|kbd|sub|sup|font|a)$/;
const ALERT_TONES: Record<string, EditorCalloutTone> = { NOTE: "info", TIP: "success", WARNING: "warning", CAUTION: "danger", IMPORTANT: "neutral" };

/** Where the tag opened just before `from` closes, counting the same tag opened again inside it. -1 when it never does. */
function closingAt(source: string, from: number, tag: string): number {
  const pattern = new RegExp(`<(/?)${tag}(?:\\s[^<>]*)?>`, "gi");
  pattern.lastIndex = from;
  let depth = 1;
  for (let match = pattern.exec(source); match; match = pattern.exec(source)) {
    depth += match[1] ? -1 : 1;
    if (!depth) return match.index;
  }
  return -1;
}

/** Inline Markdown as text and marks. */
export function parseInline(source: string): EditorText {
  let text = "";
  const marks: EditorMark[] = [];
  let last = 0;
  const nested = (inner: string, styles: Array<Omit<EditorMark, "start" | "end">>) => {
    const child = parseInline(inner);
    const start = text.length;
    for (const mark of child.marks ?? []) marks.push({ ...mark, start: mark.start + start, end: mark.end + start });
    text += child.text;
    if (child.text) for (const style of styles) marks.push({ ...style, start, end: text.length });
  };
  const pattern = new RegExp(INLINE.source, "gi");
  for (let match = pattern.exec(source); match; match = pattern.exec(source)) {
    text += source.slice(last, match.index);
    last = match.index + match[0].length;
    const [whole, escaped, ticks, code, strong, strongAlt, strike, emphasis, emphasisAlt, label, href, tag, attrs] = match;
    if (escaped !== undefined) text += escaped;
    else if (ticks !== undefined) { const body = code!.replace(/^ (.*) $/, "$1"); marks.push({ type: "code", start: text.length, end: text.length + body.length }); text += body; }
    else if (strong !== undefined || strongAlt !== undefined) nested((strong ?? strongAlt)!, [{ type: "bold" }]);
    else if (strike !== undefined) nested(strike, [{ type: "strike" }]);
    else if (emphasis !== undefined || emphasisAlt !== undefined) nested((emphasis ?? emphasisAlt)!, [{ type: "italic" }]);
    else if (label !== undefined) {
      let address = href ?? "";
      try { address = decodeURIComponent(address); } catch { /* A stray percent sign: keep it as written. */ }
      nested(label, isSafeLinkUrl(address) ? [{ type: "link", href: address }] : []);
    } else if (tag === undefined) text += "\n";
    else {
      const name = tag.toLowerCase(), close = INLINE_TAGS.test(name) ? closingAt(source, last, name) : -1;
      if (close < 0) { text += whole; continue; }
      const token = tokenizeHtml(`<${name}${attrs ?? ""}>`)[0];
      nested(source.slice(last, close), token?.type === "open" ? tagMarks(name, token.attrs) : []);
      last = source.indexOf(">", close) + 1;
      pattern.lastIndex = last;
    }
  }
  text += source.slice(last);
  const clean = normalizeMarks(marks, text.length);
  return clean.length ? { text, marks: clean } : { text };
}

const textBlock = (type: EditorBlockType, source: string, fields: Partial<EditorBlock> = {}): EditorBlock => createBlock(type, { ...parseInline(source), ...fields });

/** `| a | b |` as its cells. A `\|` is not a border. */
function cells(line: string): string[] {
  const parts = line.trim().replace(/^\|/, "").replace(/(?<!\\)\|\s*$/, "").split(/(?<!\\)\|/);
  return parts.map((part) => part.trim());
}
const RULE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const HTML_BLOCK = /^\s*<(p|h[1-6]|img|figure|table|div|aside|blockquote|ul|ol|pre|hr)\b/i;

export interface MarkdownOptions {
  /** Every line is its own paragraph, as in pasted plain text. Default false: lines of a paragraph are joined. */
  breaks?: boolean;
}

/**
 * Reads the Markdown that `toMarkdown` writes, and common Markdown beyond it:
 * headings to level six, nested lists, to-dos, tables, quotes, callouts
 * (`> [!NOTE]`), fenced code, images, `<details>` and inline HTML marks.
 */
export function fromMarkdown(markdown: string, { breaks = false }: MarkdownOptions = {}): EditorValue {
  const blocks: EditorBlock[] = [];
  // A tab is four spaces where it says how deep a line sits. Inside code it stays a tab.
  const written = markdown.replace(/\r\n?/g, "\n").split("\n");
  const lines = written.map((line) => line.replace(/\t/g, "    "));
  let paragraph: string[] = [], paragraphIndent = 0, base = 0;
  /** Columns at which the open list levels start. */
  let columns: number[] = [];
  const at = (level: number): Partial<EditorBlock> => { const indent = Math.min(MAX_INDENT, base + level); return indent ? { indent } : {}; };
  const flush = () => {
    if (paragraph.length) blocks.push(textBlock("paragraph", paragraph.join(" "), at(paragraphIndent)));
    paragraph = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const spaces = /^ */.exec(line)![0].length;
    const fence = /^\s*(`{3,}|~{3,})\s*([\w+#.-]*)\s*$/.exec(line);
    if (fence) {
      flush();
      const body: string[] = [];
      for (i++; i < lines.length && !new RegExp(`^\\s*${fence[1]![0] === "`" ? "`" : "~"}{${fence[1]!.length},}\\s*$`).test(lines[i]!); i++) body.push(spaces ? lines[i]!.slice(Math.min(spaces, /^ */.exec(lines[i]!)![0].length)) : written[i]!);
      blocks.push(createBlock("code", { text: body.join("\n"), ...(fence[2] ? { language: fence[2] } : null), ...at(columns.filter((column) => column < spaces).length) }));
      continue;
    }
    if (!line.trim()) { flush(); continue; }
    let match: RegExpExecArray | null;
    if ((match = /^\s*<details(\s[^<>]*)?>\s*(?:<summary>(.*)<\/summary>)?\s*$/i.exec(line))) {
      flush();
      let title = match[2];
      const given = match[1] ?? "";
      if (title === undefined && (match = /^\s*<summary>(.*)<\/summary>\s*$/i.exec(lines[i + 1] ?? ""))) { title = match[1]; i++; }
      const head = fromHTML(`<p>${title ?? ""}</p>`).blocks[0]!;
      const opening = tokenizeHtml(`<details${given}>`)[0], attrs = opening?.type === "open" ? opening.attrs : {};
      blocks.push(createBlock("toggle", { text: head.text, ...(head.marks ? { marks: head.marks } : null), ...("open" in attrs ? null : { collapsed: true }), ...(attrs["data-group"] ? { group: attrs["data-group"] } : null), ...at(0) }));
      base++;
      columns = [];
      continue;
    }
    if (/^\s*<\/details>\s*$/i.test(line)) { flush(); base = Math.max(0, base - 1); columns = []; continue; }
    if ((match = /^\s*<!--\s*block:(\{.*\})\s*-->\s*$/.exec(line))) {
      flush();
      const block = readUnknownBlock(match[1]!);
      if (block) blocks.push(block);
      continue;
    }
    if ((match = /^\s*<!--\s*embed:([\w-]+)\s+(.*?)\s*-->\s*$/.exec(line))) {
      flush();
      let data: Record<string, unknown> = {};
      try { const parsed: unknown = JSON.parse(match[2]!); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) data = parsed as Record<string, unknown>; } catch { /* Not JSON: an embed without data. */ }
      blocks.push(createBlock("embed", { kind: match[1]!, ...(Object.keys(data).length ? { data } : null), ...at(0) }));
      continue;
    }
    if (HTML_BLOCK.test(line)) {
      flush();
      const chunk = [line];
      while (i + 1 < lines.length && lines[i + 1]!.trim()) chunk.push(lines[++i]!);
      for (const block of fromHTML(chunk.join("\n")).blocks) if (block.text || block.type !== "paragraph") blocks.push(base ? { ...block, indent: Math.min(MAX_INDENT, base + (block.indent ?? 0)) } : block);
      continue;
    }
    if (spaces < 4 && (match = /^\s*(#{1,6})\s+(.*?)\s*#*$/.exec(line))) { flush(); columns = []; blocks.push(textBlock(`h${match[1]!.length}` as EditorBlockType, match[2]!, at(0))); continue; }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); columns = []; blocks.push(createBlock("divider", at(0))); continue; }
    if ((match = /^\s*!\[((?:\\.|[^\]\\])*)\]\(([^)\s]*)(?:\s+"([^"]*)")?\)\s*$/.exec(line))) {
      flush();
      let src = match[2]!;
      try { src = decodeURIComponent(src); } catch { /* Keep it as written. */ }
      src = safeImageSource(src);
      if (src) blocks.push(createBlock("image", { text: match[1]!.replace(/\\(.)/g, "$1"), src, ...(match[3] ? { caption: match[3] } : null), ...at(0) }));
      continue;
    }
    if (line.includes("|") && RULE.test(lines[i + 1] ?? "") && (lines[i + 1] ?? "").includes("-")) {
      flush();
      const head = cells(line), width = head.length;
      const rows = [head];
      for (i += 2; i < lines.length && lines[i]!.includes("|") && lines[i]!.trim(); i++) rows.push(cells(lines[i]!));
      i--;
      const titled = head.some(Boolean);
      const body = (titled ? rows : rows.slice(1)).map((row) => Array.from({ length: width }, (_, column) => ({ id: createBlockId(), ...parseInline(row[column] ?? "") })));
      if (body.length) blocks.push(createBlock("table", { table: { rows: body, ...(titled ? { header: true } : null) }, ...at(0) }));
      continue;
    }
    const item = /^( *)([-*+]|\d+[.)])\s+(.*)$/.exec(line);
    if (item) {
      flush();
      while (columns.length && columns[columns.length - 1]! > spaces) columns.pop();
      if (!columns.length || columns[columns.length - 1]! < spaces) columns.push(spaces);
      const place = at(columns.length - 1), body = item[3]!;
      const todo = /^\[([ xX])\]\s+(.*)$/.exec(body);
      if (todo && !/\d/.test(item[2]!)) blocks.push(textBlock("check", todo[2]!, { checked: todo[1] !== " ", ...place }));
      else if (/\d/.test(item[2]!)) {
        // The first item of a list says where it starts, when that is not at one.
        const start = parseInt(item[2]!, 10), level = (place as { indent?: number }).indent ?? 0;
        // What sits deeper belongs to the item before, so the list goes on past it.
        let back = blocks.length - 1;
        while (back >= 0 && (blocks[back]!.indent ?? 0) > level) back--;
        const before = blocks[back];
        const opens = !before || (before.indent ?? 0) < level || before.type !== "number";
        blocks.push(textBlock("number", body, { ...place, ...(opens && start !== 1 && start < 1e9 ? { startAt: start } : null) }));
      } else blocks.push(textBlock("bullet", body, place));
      continue;
    }
    if ((match = /^\s*>\s?(.*)$/.exec(line))) {
      flush();
      const quoted = [match[1]!];
      while (i + 1 < lines.length && (match = /^\s*>\s?(.*)$/.exec(lines[i + 1]!))) { quoted.push(match[1]!); i++; }
      const alert = /^\[!(\w+)\]\s*$/.exec(quoted[0]!);
      if (alert && ALERT_TONES[alert[1]!.toUpperCase()]) blocks.push(textBlock("callout", quoted.slice(1).join("\n"), { tone: ALERT_TONES[alert[1]!.toUpperCase()]!, ...at(0) }));
      else blocks.push(textBlock("quote", quoted.join("\n"), at(0)));
      continue;
    }
    const level = columns.filter((column) => column < spaces).length;
    if (!spaces) columns = [];
    if (breaks || (paragraph.length && level !== paragraphIndent)) flush();
    if (!paragraph.length) paragraphIndent = level;
    paragraph.push(line.trim());
  }
  flush();
  return { version: 1, blocks: blocks.length ? blocks : [createBlock()] };
}
