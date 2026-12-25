/* HTML in. Reads what `toHTML` writes and ordinary HTML from other editors, and keeps only what the document can hold. */
import { readColor } from "./colors";
import { readStyle, tokenizeHtml } from "./html-tokens";
import { normalizeMarks } from "./marks";
import { createBlock, createBlockId, isUnknownBlock, ordinalsOf, TEXT_BLOCKS } from "./model";
import { isSafeLinkUrl, safeImageSource } from "./safe-url";
import { MAX_INDENT, type EditorAlignment, type EditorBlock, type EditorBlockType, type EditorCalloutTone, type EditorImageWidth, type EditorItem, type EditorMark, type EditorSource, type EditorTable, type EditorTableCell, type EditorText, type EditorValue } from "./types";

type Style = Omit<EditorMark, "start" | "end">;
const ALIGN = ["start", "center", "end", "justify", "left", "right"];
const TONES = ["neutral", "info", "success", "warning", "danger"];

/** The marks an inline tag stands for. */
export function tagMarks(tag: string, attrs: Record<string, string>): Style[] {
  const out: Style[] = [];
  const style = readStyle(attrs.style);
  if (tag === "b" || tag === "strong") { if (!/normal|^[1-4]00$/.test(style["font-weight"] ?? "")) out.push({ type: "bold" }); }
  else if (/^(bold|bolder|[6-9]00)$/.test(style["font-weight"] ?? "")) out.push({ type: "bold" });
  if (tag === "i" || tag === "em" || tag === "cite" || style["font-style"] === "italic") out.push({ type: "italic" });
  const line = `${style["text-decoration"] ?? ""} ${style["text-decoration-line"] ?? ""}`;
  if (tag === "u" || tag === "ins" || line.includes("underline")) out.push({ type: "underline" });
  if (tag === "s" || tag === "strike" || tag === "del" || line.includes("line-through")) out.push({ type: "strike" });
  if (tag === "code" || tag === "kbd" || tag === "samp" || tag === "tt") out.push({ type: "code" });
  if (tag === "sub" || style["vertical-align"] === "sub") out.push({ type: "sub" });
  else if (tag === "sup" || style["vertical-align"] === "super") out.push({ type: "sup" });
  // One family, one size, one case: a value that is anything else is not kept.
  const family = style["font-family"], size = style["font-size"], cased = style["text-transform"];
  if (family && family.length <= 160 && /^[\w\s,'"-]+$/.test(family)) out.push({ type: "font", value: family });
  if (size && /^\d*\.?\d+(px|pt|em|rem|%)$/i.test(size)) out.push({ type: "size", value: size.toLowerCase() });
  if (cased === "uppercase" || cased === "lowercase" || cased === "capitalize") out.push({ type: "case", value: cased });
  if (tag === "span" && attrs["data-block"]) {
    // A formula inside a line. The text of the tag stands for it.
    try { const inner = JSON.parse(attrs["data-block"]) as { type?: unknown; text?: unknown } | null; if (inner?.type === "math" && typeof inner.text === "string") return [{ type: "math", value: inner.text }]; } catch { /* Not JSON: plain text. */ }
  }
  if (tag === "a" && attrs.href && isSafeLinkUrl(attrs.href)) out.push({ type: "link", href: attrs.href.trim() });
  if (attrs["data-mention"] !== undefined) return [{ type: "mention", id: attrs["data-mention"], trigger: attrs["data-trigger"] || "@" }];
  if (attrs["data-comment"]) out.push({ type: "comment", id: attrs["data-comment"] });
  const ink = readColor(attrs["data-color"] && tag !== "mark" ? attrs["data-color"] : style.color ?? (tag === "font" ? attrs.color : undefined));
  if (ink) out.push({ type: "color", color: ink });
  const fill = readColor(tag === "mark" ? attrs["data-color"] ?? style["background-color"] ?? "yellow" : attrs["data-highlight"] ?? style["background-color"] ?? style.background);
  if (fill) out.push({ type: "highlight", color: fill });
  return out;
}

const HEADING = /^h[1-6]$/;
const BLOCK_TAGS = new Set(["p", "div", "section", "article", "header", "footer", "main", "nav", "address", "dd", "dt", "dl", "center", "form", "fieldset", "body", "html", "tbody", "tfoot", "caption", "colgroup"]);

/** Types written with tags of their own, never as a whole block. */
const OWN_TAGS: readonly string[] = [...TEXT_BLOCKS, "divider", "image", "table"];
const ADDRESSES = new Set(["src", "poster", "href", "url"]);
/** Keys that would reach the prototype of the object they are set on. */
const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);
/** JSON with every address that could run code, and every key that names a prototype, left out. */
function safeJson(value: unknown, depth = 0): unknown {
  if (depth > 40) return null;
  if (Array.isArray(value)) return value.map((item) => safeJson(item, depth + 1));
  if (typeof value !== "object" || value === null) return value;
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (FORBIDDEN.has(key)) continue;
    if (typeof item === "string" && ADDRESSES.has(key)) { if (key === "href" || key === "url" ? isSafeLinkUrl(item) : safeImageSource(item)) out[key] = item; }
    else out[key] = safeJson(item, depth + 1);
  }
  return out;
}

/** A video or a page to show: web addresses only, since nothing else can be played or framed safely. */
const mediaSource = (value: string | undefined, framed: boolean): string => {
  const source = (value ?? "").trim();
  if (!source || !isSafeLinkUrl(source) || /^(mailto|tel|sms):/i.test(source)) return framed ? "" : /^blob:/i.test(source) ? source : "";
  return framed && !/^(https?:)?\/\//i.test(source) ? "" : source;
};
type Json = Record<string, unknown>;
const isRecord = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);
const word = (value: unknown): string | undefined => (typeof value === "string" ? value : undefined);
const count = (value: unknown): number | undefined => (typeof value === "number" && Number.isFinite(value) && value > 0 ? value : undefined);
const flag = (value: unknown): boolean | undefined => (typeof value === "boolean" ? value : undefined);
const oneOf = <T extends string>(value: unknown, among: readonly string[]): T | undefined => (typeof value === "string" && among.includes(value) ? (value as T) : undefined);
/** An object with the fields that have a value: an absent field stays absent. */
const filled = <T extends object>(fields: { [K in keyof T]?: T[K] | undefined }): Partial<T> => Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as Partial<T>;
const FORMATS = ["lexical", "yoopta", "html"];
const WIDTHS = ["small", "wide", "full"];
const MARKS = ["bold", "italic", "underline", "strike", "code", "sub", "sup", "link", "color", "highlight", "mention", "comment", "font", "size", "case", "math"];

/** `later`: on a block of a later release, which may name a format this one has not heard of. */
function readSource(value: unknown, later = false): EditorSource | undefined {
  if (!isRecord(value)) return undefined;
  const format = later ? (word(value.format) as EditorSource["format"] | undefined) : oneOf<EditorSource["format"]>(value.format, FORMATS);
  return format ? { ...(later ? value : null), format, data: value.data } : undefined;
}
/** Text and marks as JSON gives them: a mark that is not one, or that points at an unsafe address, is left out. */
function readWords(value: unknown): EditorText | undefined {
  if (!isRecord(value) || typeof value.text !== "string") return undefined;
  const marks: EditorMark[] = [];
  for (const item of Array.isArray(value.marks) ? value.marks.slice(0, 5000) : []) {
    if (!isRecord(item) || typeof item.type !== "string" || typeof item.start !== "number" || typeof item.end !== "number") continue;
    // A mark of a later release is kept, as a block of a later release is.
    const known = MARKS.includes(item.type), href = word(item.href);
    if (item.type === "link" && !(href && isSafeLinkUrl(href))) continue;
    marks.push({
      ...(known ? null : (item as Partial<EditorMark>)), type: item.type as EditorMark["type"], start: item.start, end: item.end,
      ...filled<EditorMark>({ href: href && isSafeLinkUrl(href) ? href : undefined, color: word(item.color), id: word(item.id), trigger: word(item.trigger), value: word(item.value), source: readSource(item.source) }),
    });
  }
  const clean = normalizeMarks(marks, value.text.length);
  return clean.length ? { text: value.text, marks: clean } : { text: value.text };
}
function readItem(value: unknown): EditorItem | undefined {
  if (!isRecord(value)) return undefined;
  const picture = isRecord(value.image) ? safeImageSource(word(value.image.src)) : "";
  return {
    id: word(value.id) || createBlockId(),
    ...filled<EditorItem>({
      title: readWords(value.title), body: readWords(value.body), source: readSource(value.source),
      image: picture && isRecord(value.image) ? { src: picture, ...filled<NonNullable<EditorItem["image"]>>({ alt: word(value.image.alt), aspectRatio: count(value.image.aspectRatio) }) } : undefined,
    }),
  };
}
function readTable(value: unknown): EditorTable | undefined {
  if (!isRecord(value) || !Array.isArray(value.rows)) return undefined;
  const rows = value.rows.slice(0, 1000).map((row) => (Array.isArray(row) ? row.slice(0, 200) : []).map((cell): EditorTableCell => {
    const words = readWords(cell) ?? { text: "" }, from: Json = isRecord(cell) ? cell : {};
    const side = oneOf<EditorAlignment>(from.align, ALIGN);
    return { id: createBlockId(), ...words, ...filled<EditorTableCell>({ colSpan: count(from.colSpan), rowSpan: count(from.rowSpan), background: readColor(word(from.background)), align: side, header: flag(from.header), source: readSource(from.source) }) };
  }));
  const width = Math.max(0, ...rows.map((row) => row.length));
  if (!width) return undefined;
  const widths = Array.isArray(value.widths) && value.widths.length === width && value.widths.every((item) => count(item)) ? (value.widths as number[]) : undefined;
  return { rows: rows.map((row) => [...row, ...Array.from({ length: width - row.length }, () => ({ id: createBlockId(), text: "" }))]), ...filled<EditorTable>({ header: flag(value.header), widths }) };
}
/** The fields a block of every type may carry, each checked. */
const FIELDS = new Set(["id", "type", "text", "marks", "checked", "language", "src", "aspectRatio", "caption", "width", "indent", "align", "tone", "collapsed", "table", "kind", "poster", "bytes", "items", "group", "startAt", "source", "data"]);

/**
 * A block written whole, as `toHTML` and `toMarkdown` write a file, a formula, tabs, steps, a carousel, a table of contents,
 * and any block of a later release. Every field is checked: one of the wrong kind, or an address that could run code, is left
 * out. Null for a type that has its own tags.
 */
export function readUnknownBlock(json: string): EditorBlock | null {
  try {
    const parsed = safeJson(JSON.parse(json));
    if (!isRecord(parsed) || typeof parsed.type !== "string" || !parsed.type || FORBIDDEN.has(parsed.type) || OWN_TAGS.includes(parsed.type)) return null;
    const type = parsed.type as EditorBlockType;
    const words = readWords({ text: word(parsed.text) ?? "", marks: parsed.marks })!;
    const given = word(parsed.src)?.trim();
    // What may be shown is decided by what shows it: a player and a frame take web addresses only.
    const src = !given ? undefined : type === "video" ? mediaSource(given, false) : type === "embed" ? mediaSource(given, true) : isSafeLinkUrl(given) || safeImageSource(given) ? given : "";
    const indent = count(parsed.indent);
    const items = Array.isArray(parsed.items) ? parsed.items.slice(0, 1000).map(readItem).filter((item): item is EditorItem => Boolean(item)) : undefined;
    // What a later release added to a block this one does not know, kept as it came.
    const later = isUnknownBlock({ type }) ? Object.fromEntries(Object.entries(parsed).filter(([key]) => !FIELDS.has(key))) : null;
    // A later release may know more widths, sides and tones than this one: on its own block they stay as written.
    const choice = <T extends string>(value: unknown, among: readonly string[]) => (later ? (word(value) as T | undefined) : oneOf<T>(value, among));
    return {
      ...later, id: createBlockId(), type, ...words,
      ...filled<EditorBlock>({
        checked: flag(parsed.checked), language: word(parsed.language), src: src || undefined, aspectRatio: count(parsed.aspectRatio), caption: word(parsed.caption),
        width: choice<EditorImageWidth>(parsed.width, WIDTHS), indent: indent ? Math.min(MAX_INDENT, Math.floor(indent)) || undefined : undefined, align: choice<EditorAlignment>(parsed.align, ALIGN),
        tone: choice<EditorCalloutTone>(parsed.tone, TONES), collapsed: flag(parsed.collapsed), table: readTable(parsed.table), kind: word(parsed.kind),
        poster: safeImageSource(word(parsed.poster)) || undefined, bytes: count(parsed.bytes), items, group: word(parsed.group), startAt: count(parsed.startAt),
        source: readSource(parsed.source, Boolean(later)), data: isRecord(parsed.data) ? parsed.data : undefined,
      }),
    };
  } catch { return null; }
}

/** How deep a tag says it sits: `data-indent`, or the padding the web editor writes, 40px a level. */
const levelOf = (attrs: Record<string, string>): number => {
  const stated = Number(attrs["data-indent"]);
  if (stated > 0) return Math.min(MAX_INDENT, Math.floor(stated));
  const padding = /^(\d+(?:\.\d+)?)px$/.exec(readStyle(attrs.style)["padding-inline-start"] ?? "");
  return padding ? Math.min(MAX_INDENT, Math.floor(Number(padding[1]) / 40)) : 0;
};
const LABELS = ["Image", "Video", "Embed"];
/** The gray the web editor paints every title cell with. It is not a color someone chose. */
const TITLE_FILL = "#f2f3f5";

interface ReadCell { cell: EditorTableCell; cols: number; rows: number }
/** Rows as HTML has them, where a spanned place has no cell, as rows of equal length with an empty cell in each such place. */
function gridOf(rows: ReadCell[][]): EditorTableCell[][] {
  const taken: boolean[][] = rows.map(() => []);
  const grid: EditorTableCell[][] = rows.map(() => []);
  let width = 0, budget = 100000;
  rows.forEach((row, r) => {
    let column = 0;
    for (const { cell, cols, rows: tall } of row) {
      while (taken[r]![column]) column++;
      if (column >= 200 || (budget -= cols * tall) < 0) break;
      grid[r]![column] = cell;
      for (let y = r; y < Math.min(rows.length, r + tall); y++) for (let x = column; x < column + cols; x++) taken[y]![x] = true;
      column += cols;
    }
    width = Math.max(width, taken[r]!.length);
  });
  return grid.map((row) => Array.from({ length: width }, (_, column) => row[column] ?? { id: createBlockId(), text: "" }));
}

interface Frame { tag: string; apply?: () => void }

/**
 * Reads HTML into a document. Scripts, styles, frames, event handlers and
 * unsafe addresses never reach the result; unknown tags are read as their text.
 */
export function fromHTML(html: string): EditorValue {
  const blocks: EditorBlock[] = [];
  let text = "", marks: EditorMark[] = [];
  let type: EditorBlockType = "paragraph", fields: Partial<EditorBlock> = {};
  const inline: Array<{ tag: string; styles: Style[]; start: number }> = [];
  const frames: Frame[] = [];
  const lists: Array<{ ordered: boolean; check: boolean; done: boolean; start?: number }> = [];
  /** The indent outside each open quote, to go back to when it closes. */
  const quoted: number[] = [];
  let quote = 0, base = 0, pre: { language?: string; level: number; coded?: boolean } | null = null;
  let table: { rows: ReadCell[][]; header: boolean; row: ReadCell[] | null; cell: { tag: string; attrs: Record<string, string> } | null; widths: number[]; level: number } | null = null;
  let figure: EditorBlock | null = null, caption = false, explicit = false;
  let align: EditorAlignment | undefined;
  /** Inside a block written whole: what it holds is for readers that do not know it. */
  let skip: { tag: string; depth: number } | null = null;
  const deeper = (level: number): Partial<EditorBlock> => { const indent = Math.min(MAX_INDENT, base + level); return indent ? { indent } : {}; };

  const closeMarks = () => { for (const item of inline) { for (const style of item.styles) marks.push({ ...style, start: item.start, end: text.length }); item.start = 0; } };
  const take = (): EditorText => {
    closeMarks();
    const lead = pre ? 0 : /^\s*/.exec(text)![0].length;
    // A highlighter ends its `code` with a line break that is not part of the code. A bare `pre` holds exactly its text.
    const body = pre ? (pre.coded ? text.replace(/^\n/, "").replace(/\n$/, "") : text.replace(/^\n/, "")) : text.trimEnd().slice(lead);
    const clean = normalizeMarks(marks.map((mark) => ({ ...mark, start: mark.start - lead, end: mark.end - lead })), body.length);
    text = ""; marks = [];
    return clean.length && !pre ? { text: body, marks: clean } : { text: body };
  };
  const indentFields = (): Partial<EditorBlock> => {
    const indent = Math.min(MAX_INDENT, base + Math.max(0, lists.length - 1));
    return { ...(indent ? { indent } : null), ...(align ? { align } : null) };
  };
  /** Ends the block being read. Empty text makes no block unless `force`. */
  const flush = (force = false) => {
    if (table?.row || caption) return;
    const body = take();
    if (!body.text && !force) return;
    const list = lists[lists.length - 1];
    // The first text of an item is the item. What follows inside it is a paragraph one level in.
    const item = type === "paragraph" && list && !list.done;
    if (item) list.done = true;
    const kind: EditorBlockType = item ? (list.check ? "check" : list.ordered ? "number" : "bullet") : type === "paragraph" && quote && !list ? "quote" : type;
    const place = indentFields();
    if (list && !item) place.indent = Math.min(MAX_INDENT, (place.indent ?? 0) + 1);
    const start = item && list.ordered && list.start !== undefined && list.start !== 1 ? { startAt: list.start } : null;
    if (item) list.start = undefined;
    const made = createBlock(kind, { ...body, ...place, ...(kind === "check" ? { checked: false } : null), ...(item || type !== "paragraph" ? fields : null) });
    // A list that only goes on counting after a block inside it needs no number of its own: the editor counts on by itself.
    if (start && ordinalsOf([...blocks.slice(-200), made]).pop() !== start.startAt) made.startAt = start.startAt;
    blocks.push(made);
    if (!item) { type = "paragraph"; fields = {}; }
  };
  const push = (block: EditorBlock) => { flush(); blocks.push(block); };
  const readAlign = (attrs: Record<string, string>) => {
    const value = (readStyle(attrs.style)["text-align"] ?? attrs.align ?? "").toLowerCase();
    return ALIGN.includes(value) ? (value as EditorAlignment) : undefined;
  };

  for (const token of tokenizeHtml(html)) {
    if (skip) {
      if (token.type !== "text" && token.tag === skip.tag && !(token.type === "open" && token.selfClosing)) skip.depth += token.type === "open" ? 1 : -1;
      if (skip.depth <= 0) skip = null;
      continue;
    }
    if (token.type === "text") {
      if (pre) { text += token.text; continue; }
      const piece = token.text.replace(/[\s\u200b]+/g, (space) => (space.includes("\u00a0") ? space : " "));
      text += !text || /\s$/.test(text) ? piece.replace(/^ /, "") : piece;
      continue;
    }
    const { tag } = token;
    if (token.type === "open") {
      const { attrs } = token;
      if (pre) {
        if (tag === "code") pre.coded = true;
        if (tag === "code") pre.language = /language-([\w+#-]+)/.exec(attrs.class ?? "")?.[1] ?? attrs["data-language"] ?? pre.language;
        // The web editor writes the lines of code apart with `br`.
        else if (tag === "br") text += "\n";
        continue;
      }
      if (tag === "br") { if (table?.row || caption || quote) text += "\n"; else flush(Boolean(text)); continue; }
      if (tag === "hr") { push(createBlock("divider", deeper(levelOf(attrs)))); continue; }
      if (tag === "col") {
        const width = /^(\d+(?:\.\d+)?)(px)?$/.exec(readStyle(attrs.style).width ?? attrs.width ?? "");
        if (table && !table.rows.length && !table.row) table.widths.push(width ? Number(width[1]) : 0);
        continue;
      }
      if (tag === "img") {
        const src = safeImageSource(attrs.src);
        if (!src) continue;
        const width = Number(attrs.width), height = Number(attrs.height);
        const stated = Number(attrs["data-aspect-ratio"]);
        const ratio = stated > 0 && Number.isFinite(stated) ? stated : width > 0 && height > 0 ? width / height : 0;
        const image = createBlock("image", { text: attrs.alt ?? "", src, ...(ratio ? { aspectRatio: ratio } : null), ...deeper(0) });
        if (figure) Object.assign(figure, { type: "image", text: image.text, src, ...(image.aspectRatio ? { aspectRatio: image.aspectRatio } : null) });
        else if (!table?.row) push(image);
        continue;
      }
      if (tag === "video" || tag === "iframe") {
        const framed = tag === "iframe", src = mediaSource(attrs.src, framed);
        if (!src) continue;
        const label = attrs["aria-label"] ?? attrs.title ?? "", poster = framed ? "" : safeImageSource(attrs.poster);
        // A figure that says it is a video stays one, also when a player page shows it.
        const kind: EditorBlockType = framed && !(figure && explicit && figure.type === "video") ? "embed" : "video";
        const media = { type: kind, text: LABELS.includes(label) ? "" : label, src, ...(poster ? { poster } : null) };
        if (figure) Object.assign(figure, media);
        else if (!table?.row) push(createBlock(kind, { ...media, ...deeper(0) }));
        continue;
      }
      if (tag === "input") { if (attrs.type === "checkbox" && lists.length) { lists[lists.length - 1]!.check = true; fields = { ...fields, checked: "checked" in attrs }; } continue; }
      if (token.selfClosing) continue;
      if (tag === "pre") { flush(); pre = { language: attrs["data-language"], level: levelOf(attrs) }; continue; }
      if (HEADING.test(tag)) {
        flush();
        const before = base;
        if (!lists.length) base = Math.min(MAX_INDENT, base + levelOf(attrs));
        type = tag as EditorBlockType; align = readAlign(attrs);
        frames.push({ tag, apply: () => { flush(); align = undefined; base = before; } });
        continue;
      }
      if (tag === "ul" || tag === "ol") {
        flush();
        const start = tag === "ol" && /^\d{1,9}$/.test(attrs.start ?? "") ? Number(attrs.start) : undefined;
        lists.push({ ordered: tag === "ol", done: true, check: attrs["data-type"] === "checklist" || attrs["data-type"] === "checkbox" || attrs.__lexicallisttype === "check" || /task|check/.test(attrs.class ?? ""), start });
        continue;
      }
      if (tag === "li") {
        flush();
        const list = lists[lists.length - 1];
        if (list) list.done = false;
        // The web editor's own to-do item is a checkbox role with its state.
        // The rich editor's engine writes a bare `checked` on a done item of `ul[data-type=checkbox]`.
        const ticked = attrs["data-checked"] ?? (attrs.role === "checkbox" ? attrs["aria-checked"] : list?.check && "checked" in attrs ? "true" : undefined);
        if (list && (ticked !== undefined || /task-list-item/.test(attrs.class ?? ""))) { list.check = true; fields = { checked: ticked === "true" }; }
        else if (list?.check) fields = { checked: false };
        continue;
      }
      if (tag === "blockquote") {
        flush(); quote++; quoted.push(base);
        if (!lists.length) base = Math.min(MAX_INDENT, base + levelOf(attrs));
        align = readAlign(attrs) ?? align;
        continue;
      }
      if (tag === "aside" || attrs["data-callout"] !== undefined) {
        flush();
        const tone = TONES.includes(attrs["data-callout"] ?? "") ? (attrs["data-callout"] as EditorCalloutTone) : "info";
        const before = base;
        if (!lists.length) base = Math.min(MAX_INDENT, base + levelOf(attrs));
        type = "callout"; fields = { tone }; align = readAlign(attrs) ?? align;
        frames.push({ tag, apply: () => { flush(); base = before; align = undefined; } });
        continue;
      }
      if (tag === "details") {
        flush();
        const at = blocks.length, open = "open" in attrs, group = attrs["data-group"], before = base;
        if (!lists.length) base = Math.min(MAX_INDENT, base + levelOf(attrs));
        frames.push({ tag, apply: () => { flush(); base = before; const head = blocks[at]; if (head?.type === "toggle") { if (!open) head.collapsed = true; if (group) head.group = group; } } });
        continue;
      }
      if (tag === "summary") { flush(); type = "toggle"; frames.push({ tag, apply: () => { flush(true); base = Math.min(MAX_INDENT, base + 1); } }); continue; }
      if (tag === "figure") {
        flush();
        const width = attrs["data-width"], stated = Number(attrs["data-aspect-ratio"]), kind = attrs["data-vds-editor-media"];
        explicit = kind !== undefined;
        figure = createBlock(kind === "video" ? "video" : kind === "embed" ? "embed" : "image", { ...(width === "small" || width === "wide" ? { width: width as EditorImageWidth } : null), ...(stated > 0 && Number.isFinite(stated) ? { aspectRatio: stated } : null), ...deeper(levelOf(attrs)), ...(readAlign(attrs) ? { align: readAlign(attrs) } : null) });
        continue;
      }
      if (tag === "figcaption") { flush(); caption = true; continue; }
      if (tag === "table") { flush(); table = { rows: [], header: false, row: null, cell: null, widths: [], level: levelOf(attrs) }; continue; }
      if (tag === "thead") { if (table) table.header = true; continue; }
      if (tag === "tr") { if (table) { table.row = []; text = ""; marks = []; } continue; }
      if (tag === "td" || tag === "th") { if (table?.row) { if (tag === "th" && !table.rows.length) table.header = true; table.cell = { tag, attrs }; text = ""; marks = []; } continue; }
      if (attrs["data-block"] && tag !== "span") {
        const block = readUnknownBlock(attrs["data-block"]);
        if (block) push({ ...block, ...deeper(levelOf(attrs) + (block.indent ?? 0)) });
        skip = { tag, depth: 1 };
        continue;
      }
      if (attrs["data-embed"]) {
        let data: Record<string, unknown> | undefined;
        try { const parsed: unknown = safeJson(JSON.parse(attrs["data-data"] ?? "null")); if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) data = parsed as Record<string, unknown>; } catch { /* Not JSON: an embed without data. */ }
        push(createBlock("embed", { kind: attrs["data-embed"], ...(data ? { data } : null), ...deeper(levelOf(attrs)) }));
        skip = { tag, depth: 1 };
        continue;
      }
      if (BLOCK_TAGS.has(tag)) {
        // Paragraphs inside one cell are its lines.
        if (table?.row) { if (text.trim()) text = `${text.trimEnd()}\n`; frames.push({ tag }); continue; }
        flush();
        const before = base;
        if (!lists.length) base = Math.min(MAX_INDENT, base + levelOf(attrs));
        align = readAlign(attrs) ?? align;
        frames.push({ tag, apply: () => { flush(); base = before; align = undefined; } });
        continue;
      }
      inline.push({ tag, styles: tagMarks(tag, attrs), start: text.length });
      continue;
    }
    // A closing tag.
    if (tag === "pre") { if (pre) { const { language, level } = pre; const body = take(); pre = null; blocks.push(createBlock("code", { text: body.text, ...(language ? { language } : null), ...deeper(level) })); } continue; }
    if (pre) continue;
    if (tag === "ul" || tag === "ol") { flush(); lists.pop(); fields = {}; continue; }
    if (tag === "li") { flush(); fields = {}; const list = lists[lists.length - 1]; if (list) list.done = true; continue; }
    if (tag === "blockquote") { flush(); quote = Math.max(0, quote - 1); base = quoted.pop() ?? base; align = undefined; continue; }
    if (tag === "figcaption") {
      caption = false;
      const body = take();
      // Earlier releases of the web editor wrote the description, or the kind, where a caption goes.
      if (figure && body.text && !(explicit && (body.text === figure.text || LABELS.includes(body.text)))) figure.caption = body.text;
      continue;
    }
    if (tag === "figure") { if (figure?.src) blocks.push(figure); figure = null; explicit = false; continue; }
    if (tag === "td" || tag === "th") {
      if (table?.row && table.cell) {
        const { attrs } = table.cell, style = readStyle(attrs.style);
        const cols = Math.max(1, Math.min(200, Math.floor(Number(attrs.colspan)) || 1)), tall = Math.max(1, Math.min(1000, Math.floor(Number(attrs.rowspan)) || 1));
        const fill = readColor(attrs["data-color"] ?? style["background-color"] ?? style.background);
        const side = (style["text-align"] ?? attrs.align ?? "").toLowerCase();
        const cell: EditorTableCell = { id: createBlockId(), ...take() };
        if (cols > 1) cell.colSpan = cols;
        if (tall > 1) cell.rowSpan = tall;
        if (fill && !(table.cell.tag === "th" && fill === TITLE_FILL && !attrs["data-color"])) cell.background = fill;
        if (ALIGN.includes(side) && side !== "start") cell.align = side as EditorAlignment;
        if (table.cell.tag === "th" && !(table.header && !table.rows.length)) cell.header = true;
        table.row.push({ cell, cols, rows: tall });
        table.cell = null;
      }
      continue;
    }
    if (tag === "tr") { if (table?.row) { if (table.row.length) table.rows.push(table.row); table.row = null; } continue; }
    if (tag === "table") {
      if (table?.rows.length) {
        const rows = gridOf(table.rows), width = rows[0]?.length ?? 0;
        const widths = table.widths.length === width && table.widths.every((value) => value > 0) ? table.widths : undefined;
        blocks.push(createBlock("table", { table: { rows, ...(table.header ? { header: true } : null), ...(widths ? { widths } : null) }, ...deeper(table.level) }));
      }
      table = null; text = ""; marks = [];
      continue;
    }
    let frame = -1;
    for (let i = frames.length - 1; i >= 0; i--) if (frames[i]!.tag === tag) { frame = i; break; }
    if (frame >= 0) { for (const item of frames.splice(frame).reverse()) item.apply?.(); continue; }
    for (let i = inline.length - 1; i >= 0; i--) {
      if (inline[i]!.tag !== tag) continue;
      const [item] = inline.splice(i, 1);
      for (const style of item!.styles) marks.push({ ...style, start: item!.start, end: text.length });
      break;
    }
  }
  flush();
  for (const item of frames.reverse()) item.apply?.();
  return { version: 1, blocks: blocks.length ? blocks : [createBlock()] };
}

/** True when text is HTML and not prose that happens to hold a `<`. */
export const looksLikeHtml = (text: string) => /<\/?(p|div|span|br|h[1-6]|ul|ol|li|table|a|b|i|strong|em|img|blockquote|pre|meta|html|body)\b[^>]*>/i.test(text);
