/*
 * Lexical JSON, as react-editor stores it, to the native document and back.
 *
 * Reading a node and writing its blocks again must give the node back. Most
 * nodes do that from the blocks alone. One that does not (an unknown prop, a
 * shape the editor would not write) is kept in `source` and written back as it
 * is while its block still says what the node says.
 */
import type { EditorAlignment, EditorBlock, EditorBlockType, EditorMark, EditorTableCell, EditorText, EditorValue } from "@virtari-packages/native-editor-document";
import { fillCss, fillKey, inkCss, inkKey } from "./colors";
import { isSafeLinkUrl, MAX_INDENT, normalizeMarks, safeImageSource } from "./native";
import {
  asArray, asCount, asString, carried, carryWhole, deepEqual, emptyValue, flatten, idMaker, isRecord, layout, piecesOf, readStored, sameBlock, scrub, sumOf, wholeAt, withSource,
  MAX_DEPTH, OBJECT, SOURCE_MARK, otherMarks, restoreMarks, tidyBlock, type Carried, type Json,
} from "./shared";

const FORMAT = "lexical" as const;

/** Lexical's text formats, from its constants. */
const BITS: ReadonlyArray<[EditorMark["type"], number]> = [["bold", 1], ["italic", 2], ["strike", 4], ["underline", 8], ["code", 16], ["sub", 32], ["sup", 64]];
const HIGHLIGHT = 128;
const CASES: Record<string, number> = { lowercase: 256, uppercase: 512, capitalize: 1024 };
const KNOWN_BITS = 2047;
const ALIGN = ["left", "start", "center", "right", "end", "justify"];
const TONES = ["neutral", "info", "success", "warning", "danger"];
const TEXT_KEYS = new Set(["detail", "format", "mode", "style", "text", "type", "version"]);
const LIST_TYPES: readonly string[] = ["bullet", "number", "check"];

/** Every node type react-editor can register, with those Lexical always has. */
export const LEXICAL_NODES: readonly string[] = [
  "root", "paragraph", "text", "linebreak", "tab", "heading", "quote", "link", "autolink", "list", "listitem", "code", "code-highlight", "horizontalrule", "mark",
  "table", "tablerow", "tablecell", "overflow", "vds-editor-media", "vds-callout", "vds-toggle", "vds-toggle-title", "vds-toggle-content", "vds-mention", "vds-block",
];

export interface LexicalOptions {
  /** The node types the editor that will open the document has registered. A block with no node among them is written as `vds-block`, or as a paragraph of its text. Default: all of react-editor's. */
  nodes?: readonly string[];
}

const element = (type: string, children: unknown[], fields: Json = {}): Json => ({ children, direction: null, format: "", indent: 0, type, version: 1, ...fields });
const ROOT: Json = { direction: null, format: "", indent: 0, type: "root", version: 1 };
const shellOf = (node: Json): Json => { const { children: _children, ...shell } = node; return shell; };
const indentOf = (block: EditorBlock | undefined) => (typeof block?.indent === "number" && block.indent > 0 ? Math.min(MAX_INDENT, Math.floor(block.indent)) : 0);
const isList = (block: EditorBlock | undefined) => !!block && LIST_TYPES.includes(block.type);
/** What a document says beside the node's own fields: Lexical keeps `$` on a node it knows. */
const extrasOf = (node: Json): Json => (isRecord(node.$) && isRecord(node.$.vds) ? node.$.vds : {});

/* ── Inline: in ──────────────────────────────────────────────────────── */

interface Run { text: string; marks: EditorMark[]; units: number }

function declarations(style: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  for (const part of style.split(";")) {
    const cut = part.indexOf(":");
    if (cut > 0) out.push([part.slice(0, cut).trim().toLowerCase(), part.slice(cut + 1).trim()]);
  }
  return out;
}

function readText(node: Json, run: Run, mention: boolean): void {
  const start = run.text.length;
  run.text += asString(node.text);
  const end = run.text.length;
  if (end === start) return;
  const push = (mark: Omit<EditorMark, "start" | "end">) => { run.marks.push({ ...mark, start, end }); };
  const format = typeof node.format === "number" ? node.format : 0;
  for (const [type, bit] of BITS) if (format & bit) push({ type });
  if (format & HIGHLIGHT) push({ type: "highlight", color: "yellow", source: { format: FORMAT, data: { bit: true } } });
  const cased = Object.keys(CASES).find((name) => format & CASES[name]!);
  if (cased) push({ type: "case", value: cased });
  const extra: Json = {};
  if (format & ~KNOWN_BITS) extra.format = format & ~KNOWN_BITS;
  let left = "";
  for (const [name, value] of declarations(asString(node.style))) {
    const ink = name === "color" ? inkKey(value) : undefined, fill = name === "background-color" ? fillKey(value) : undefined;
    if (ink) push({ type: "color", color: ink });
    else if (fill) push({ type: "highlight", color: fill });
    else if (name === "font-family" && value) push({ type: "font", value });
    else if (name === "font-size" && value) push({ type: "size", value });
    else if (name === "text-transform" && value in CASES && !cased) push({ type: "case", value, source: { format: FORMAT, data: { css: true } } });
    else left += `${name}: ${value};`;
  }
  if (left) extra.style = left;
  if (typeof node.detail === "number" && node.detail !== 0) extra.detail = node.detail;
  if (typeof node.mode === "string" && node.mode !== (mention ? "token" : "normal")) extra.mode = node.mode;
  for (const key in node) if (!TEXT_KEYS.has(key) && !(mention && (key === "id" || key === "trigger"))) extra[key] = node[key];
  if (mention) push({ type: "mention", id: String(node.id ?? ""), trigger: asString(node.trigger, "@") || "@" });
  if (Object.keys(extra).length) push({ type: SOURCE_MARK, source: { format: FORMAT, data: { props: extra } } });
}

const PLAIN_LINK = element("link", [], { rel: "noreferrer", target: null, title: null });

function readInline(children: unknown[], run: Run, depth: number): void {
  for (const child of children) {
    if (!isRecord(child)) continue;
    const type = child.type, start = run.text.length;
    if (type === "text" || type === "code-highlight") readText(child, run, false);
    else if (type === "vds-mention") readText(child, run, true);
    else if (type === "linebreak") run.text += "\n";
    else if (type === "tab") run.text += "\t";
    else if (depth < MAX_DEPTH && (type === "link" || type === "autolink")) {
      readInline(asArray(child.children), run, depth + 1);
      const url = asString(child.url), shell = shellOf(child);
      if (run.text.length > start && url && isSafeLinkUrl(url)) {
        const { url: _url, ...rest } = shell;
        run.marks.push({ type: "link", href: url, start, end: run.text.length, ...(deepEqual(rest, shellOf(PLAIN_LINK)) ? null : { source: { format: FORMAT, data: { node: rest } } }) });
      }
    } else if (depth < MAX_DEPTH && type === "mark") {
      readInline(asArray(child.children), run, depth + 1);
      for (const id of asArray(child.ids)) if (typeof id === "string" && id && run.text.length > start) run.marks.push({ type: "comment", id, start, end: run.text.length });
    } else if (depth < MAX_DEPTH && type === "overflow") readInline(asArray(child.children), run, depth + 1);
    else if (type === "vds-block" && isRecord(child.block) && child.block.type === "math") {
      const latex = asString(child.block.text);
      run.text += asString(child.block.label) || latex || OBJECT;
      run.marks.push({ type: "math", value: latex, start, end: run.text.length });
    } else {
      // A node with no mark of its own: its range stands for it, and it is written back whole.
      run.text += flatten(child).replace(/\s+/g, " ") || OBJECT;
      run.marks.push({ type: SOURCE_MARK, start, end: run.text.length, source: { format: FORMAT, data: { node: child, n: run.units++ } } });
    }
  }
}

function inlineOf(children: unknown, depth: number): EditorText {
  const run: Run = { text: "", marks: [], units: 0 };
  readInline(asArray(children), run, depth);
  const marks = normalizeMarks(run.marks, run.text.length);
  return marks.length ? { text: run.text, marks } : { text: run.text };
}

/* ── Inline: out ─────────────────────────────────────────────────────── */

const unitNode = (mark: EditorMark): Json | undefined => {
  const data = mark.type === SOURCE_MARK ? carried(mark, FORMAT) : undefined;
  return data && isRecord(data.node) ? data.node : undefined;
};
const isUnit = (mark: EditorMark) => mark.type === "mention" || mark.type === "math" || unitNode(mark) !== undefined;
/** A value written into a style: one declaration, never a second one and never an address. */
const cssValue = (value: string | undefined) => { const clean = (value ?? "").replace(/[;{}<>\\\n\r]/g, "").trim().slice(0, 200); return /url\s*\(|expression\s*\(|@import/i.test(clean) ? "" : clean; };

function textFields(marks: EditorMark[]): { format: number; style: string; extra: Json } {
  let format = 0, style = "", tail = "";
  const extra: Json = {};
  for (const mark of marks) {
    const bit = BITS.find(([type]) => type === mark.type)?.[1];
    const data = carried(mark, FORMAT);
    if (bit) format |= bit;
    else if (mark.type === "highlight" && data?.bit === true) format |= HIGHLIGHT;
    else if (mark.type === "color") { const css = inkCss(mark.color); if (css) style += `color: ${css};`; }
    else if (mark.type === "highlight") { const css = fillCss(mark.color); if (css) style += `background-color: ${css};`; }
    else if (mark.type === "font") { const css = cssValue(mark.value); if (css) style += `font-family: ${css};`; }
    else if (mark.type === "size") { const css = cssValue(mark.value); if (css) style += `font-size: ${css};`; }
    else if (mark.type === "case" && mark.value && mark.value in CASES) { if (data?.css === true) style += `text-transform: ${mark.value};`; else format |= CASES[mark.value]!; }
    else if (mark.type === SOURCE_MARK && data && isRecord(data.props)) {
      const { style: more, format: bits, ...rest } = data.props;
      Object.assign(extra, rest);
      if (typeof more === "string") tail += more;
      if (typeof bits === "number") format |= bits;
    }
  }
  return { format, style: style + tail, extra };
}

function writeInline(unit: EditorText, allowed: ReadonlySet<string>): Json[] {
  const out: Json[] = [];
  let link = null as { mark: EditorMark; children: Json[] } | null;
  let note = null as { key: string; children: Json[] } | null;
  for (const piece of piecesOf(asString(unit.text), unit.marks, isUnit)) {
    const linked = allowed.has("link") ? piece.marks.find((mark) => mark.type === "link" && typeof mark.href === "string" && mark.href && isSafeLinkUrl(mark.href)) : undefined;
    if (linked !== link?.mark) {
      note = null;
      if (linked) {
        const shell = carried(linked, FORMAT)?.node;
        const children: Json[] = [];
        out.push({ ...(isRecord(shell) ? shell : shellOf(PLAIN_LINK)), children, url: linked.href });
        link = { mark: linked, children };
      } else link = null;
    }
    const target = link ? link.children : out;
    const ids = allowed.has("mark") ? [...new Set(piece.marks.filter((mark) => mark.type === "comment" && typeof mark.id === "string" && mark.id).map((mark) => mark.id!))] : [];
    const key = ids.join("\u0000");
    if (!ids.length) note = null;
    else if (note?.key !== key) {
      const children: Json[] = [];
      target.push(element("mark", children, { ids }));
      note = { key, children };
    }
    const leaves = note ? note.children : target;
    const whole = piece.marks.map(unitNode).find(Boolean);
    if (whole) { leaves.push(whole); continue; }
    const { format, style, extra } = textFields(piece.marks);
    const math = piece.marks.find((mark) => mark.type === "math");
    if (math && allowed.has("vds-block")) {
      const latex = asString(math.value) || (piece.text === OBJECT ? "" : piece.text);
      leaves.push({ type: "vds-block", version: 1, inline: true, block: { type: "math", text: latex, ...(piece.text !== latex && piece.text !== OBJECT ? { label: piece.text } : null) } });
      continue;
    }
    const mention = piece.marks.find((mark) => mark.type === "mention");
    if (mention && allowed.has("vds-mention")) {
      leaves.push({ detail: 0, mode: "token", ...extra, format, style, text: piece.text, type: "vds-mention", version: 1, id: asString(mention.id), trigger: asString(mention.trigger, "@") || "@" });
      continue;
    }
    for (const part of piece.text.split(/(\n|\t)/)) {
      if (part === "\n") leaves.push({ type: "linebreak", version: 1 });
      else if (part === "\t") leaves.push({ detail: 2, format: 0, mode: "normal", style: "", text: "\t", type: "tab", version: 1 });
      else if (part) leaves.push({ detail: 0, mode: "normal", ...extra, format, style, text: part, type: "text", version: 1 });
    }
  }
  return out;
}

/* ── Blocks: in ──────────────────────────────────────────────────────── */

interface Reading { keep: boolean }

const alignOf = (format: unknown): EditorAlignment | undefined => (typeof format === "string" && ALIGN.includes(format) ? (format as EditorAlignment) : undefined);
const draft = (type: string, fields: Partial<EditorBlock> = {}): EditorBlock => ({ id: "", type: type as EditorBlockType, text: "", ...fields });
const place = (block: EditorBlock, indent: number, format?: unknown): EditorBlock => {
  const level = Math.max(0, Math.min(MAX_INDENT, indent)), align = alignOf(format);
  if (level) block.indent = level;
  if (align) block.align = align;
  return block;
};
const keepNode = (block: EditorBlock, node: Json, reading: Reading, more?: Carried): EditorBlock => (reading.keep ? withSource(block, FORMAT, { node, ...more }) : block);

const textBlock = (type: string, node: Json, base: number, depth: number, fields: Partial<EditorBlock> = {}): EditorBlock =>
  place(draft(type, { ...inlineOf(node.children, depth), ...fields }), base + asCount(node.indent, 0), node.format);

/** A node this editor has no block for: shown as a note, written back as it is. */
const unknownBlock = (node: Json): EditorBlock => withSource(draft("unknown", { text: flatten(node).trim() }), FORMAT, { node });

function codeText(children: unknown): string {
  let text = "";
  for (const child of asArray(children)) if (isRecord(child)) text += child.type === "linebreak" ? "\n" : asString(child.text);
  return text;
}

const MEDIA_WIDTHS = ["small", "wide"];
function mediaBlock(node: Json, base: number): EditorBlock | null {
  const kind = node.kind === "video" || node.kind === "embed" ? node.kind : "image";
  const address = asString(node.src);
  const src = kind === "embed" ? (/^(https?:)?\/\//i.test(address.trim()) && isSafeLinkUrl(address) ? address.trim() : "") : safeImageSource(address);
  if (!src) return null;
  const extras = extrasOf(node);
  const block = draft(kind, { text: asString(node.alt), src });
  if (typeof node.caption === "string" && node.caption) block.caption = node.caption;
  if (typeof node.width === "string" && MEDIA_WIDTHS.includes(node.width)) block.width = node.width as EditorBlock["width"];
  if (typeof node.aspectRatio === "number" && node.aspectRatio > 0 && Number.isFinite(node.aspectRatio)) block.aspectRatio = node.aspectRatio;
  if (kind === "video" && typeof extras.poster === "string" && safeImageSource(extras.poster)) block.poster = extras.poster;
  if (typeof extras.align === "string" && ALIGN.includes(extras.align)) block.align = extras.align as EditorBlock["align"];
  return place(block, base + asCount(extras.indent, 0));
}

function cellOf(node: Json, row: number, titled: boolean, depth: number): EditorTableCell {
  const paragraphs = asArray(node.children).filter(isRecord);
  let text = "";
  const marks: EditorMark[] = [];
  paragraphs.forEach((paragraph, index) => {
    const part = inlineOf(paragraph.children, depth);
    if (index) text += "\n";
    for (const mark of part.marks ?? []) marks.push({ ...mark, start: mark.start + text.length, end: mark.end + text.length });
    text += part.text;
  });
  const clean = normalizeMarks(marks, text.length);
  const cell: EditorTableCell = { id: "", text, ...(clean.length ? { marks: clean } : null) };
  const cols = asCount(node.colSpan, 1, 1, 200), tall = asCount(node.rowSpan, 1, 1, 1000);
  if (cols > 1) cell.colSpan = cols;
  if (tall > 1) cell.rowSpan = tall;
  const fill = typeof node.backgroundColor === "string" ? fillKey(node.backgroundColor) : undefined;
  if (fill) cell.background = fill;
  const align = alignOf(paragraphs[0]?.format);
  if (align) cell.align = align;
  const state = asCount(node.headerState, 0, 0, 3);
  if (row === 0 && titled ? state & 2 : state) cell.header = true;
  return cell;
}

function tableBlock(node: Json, base: number, depth: number): EditorBlock {
  const rows = asArray(node.children).filter(isRecord).map((row) => asArray(row.children).filter(isRecord));
  const titled = rows.length > 0 && rows[0]!.length > 0 && rows[0]!.every((cell) => asCount(cell.headerState, 0, 0, 3) & 1);
  const { at, width } = layout(rows, (cell) => ({ cols: asCount(cell.colSpan, 1, 1, 200), rows: asCount(cell.rowSpan, 1, 1, 1000) }));
  const grid = at.map((row, r) => Array.from({ length: width }, (_, c): EditorTableCell => {
    const spot = row[c];
    return spot?.own ? cellOf(spot.cell, r, titled, depth) : { id: "", text: "" };
  }));
  const widths = asArray(node.colWidths).filter((value): value is number => typeof value === "number" && value > 0);
  const table = { rows: grid, ...(titled ? { header: true } : null), ...(widths.length === width && width ? { widths } : null) };
  return place(draft("table", { table }), base + asCount(node.indent, 0));
}

const listKind = (list: Json): string => (list.listType === "check" ? "check" : list.listType === "number" || (list.listType === undefined && list.tag === "ol") ? "number" : "bullet");

function itemBlock(item: Json, kind: string, level: number, start: number | undefined, depth: number): EditorBlock {
  const block = place(draft(kind, inlineOf(asArray(item.children).filter((child) => !isRecord(child) || child.type !== "list"), depth)), level, item.format);
  if (kind === "check") block.checked = item.checked === true;
  if (start !== undefined) block.startAt = start;
  return block;
}

function readList(list: Json, level: number, out: EditorBlock[], reading: Reading, depth: number, wrap?: Json): void {
  const kind = listKind(list), from = out.length;
  const begins = asCount(list.start, 1, 0, 1e9);
  let first = true;
  for (const item of asArray(list.children)) {
    if (!isRecord(item)) continue;
    const kids = asArray(item.children), nested = kids.filter((child): child is Json => isRecord(child) && child.type === "list");
    if (depth < MAX_DEPTH && nested.length && nested.length === kids.length) {
      for (const inner of nested) readList(inner, level + 1, out, reading, depth + 1, shellOf(item));
      continue;
    }
    const block = itemBlock(item, kind, level, first && kind === "number" && begins !== 1 ? begins : undefined, depth);
    out.push(keepNode(block, nested.length ? { ...item, children: kids.filter((child) => !nested.includes(child as Json)) } : item, reading));
    first = false;
    if (depth < MAX_DEPTH) for (const inner of nested) readList(inner, level + 1, out, reading, depth + 1);
  }
  // The shells of the list and of the item it hangs in go on the first block read from it.
  const head = out[from];
  if (head && reading.keep) head.source = { format: FORMAT, data: { ...carried(head, FORMAT), list: shellOf(list), ...(wrap ? { wrap } : null) } };
}

function toggleBlock(node: Json, title: Json | undefined, base: number, depth: number): EditorBlock {
  const block = place(draft("toggle", inlineOf(title?.children, depth)), base + asCount(node.indent, 0), title?.format);
  if (node.open === false) block.collapsed = true;
  if (typeof node.group === "string" && node.group) block.group = node.group;
  return block;
}

/** The block a node is by itself: its own text and fields, not the blocks inside it. Null for a node that is several blocks or none. */
function ownBlock(node: Json, base: number, depth: number): EditorBlock | null {
  switch (node.type) {
    case "paragraph": return textBlock("paragraph", node, base, depth);
    case "heading": return textBlock(typeof node.tag === "string" && /^h[1-6]$/.test(node.tag) ? node.tag : "h1", node, base, depth);
    case "quote": return textBlock("quote", node, base, depth);
    case "vds-callout": return textBlock("callout", node, base, depth, { tone: (typeof node.tone === "string" && TONES.includes(node.tone) ? node.tone : "info") as EditorBlock["tone"] });
    case "code": {
      const block = place(draft("code", { text: codeText(node.children) }), base + asCount(node.indent, 0));
      if (typeof node.language === "string" && node.language) block.language = node.language;
      return block;
    }
    case "horizontalrule": return place(draft("divider"), base + asCount(extrasOf(node).indent, 0));
    case "vds-editor-media": return mediaBlock(node, base);
    case "table": return tableBlock(node, base, depth);
    case "vds-toggle": {
      const kids = asArray(node.children).filter(isRecord);
      return toggleBlock(node, kids.find((child) => child.type === "vds-toggle-title"), base, depth);
    }
    case "vds-block": {
      const inner = node.block;
      const tidy = tidyBlock(inner);
      if (!tidy || !isRecord(inner)) return null;
      const block: EditorBlock = { ...tidy, id: asString(inner.id) };
      const level = base + indentOf(block);
      if (level) block.indent = Math.min(MAX_INDENT, level); else delete block.indent;
      return block;
    }
    default: return null;
  }
}

function readNode(node: unknown, base: number, out: EditorBlock[], reading: Reading, depth: number): void {
  if (!isRecord(node)) return;
  if (depth >= MAX_DEPTH) { out.push(unknownBlock(node)); return; }
  if (node.type === "list") { readList(node, base, out, reading, depth); return; }
  // A node the web editor wrapped because it had no class for it: read what was wrapped.
  if (node.type === "vds-block" && isRecord(node.block) && isRecord(node.block.source) && node.block.source.format === FORMAT && isRecord(node.block.source.data) && typeof node.block.source.data.type === "string") {
    out.push(withSource(draft("unknown", { text: asString(node.block.text) }), FORMAT, { node }));
    return;
  }
  const block = ownBlock(node, base, depth);
  if (!block) { out.push(unknownBlock(node)); return; }
  const foreign = extrasOf(node).source;
  if (isRecord(foreign) && typeof foreign.format === "string" && foreign.format !== FORMAT && !block.source) block.source = foreign as unknown as EditorBlock["source"];
  restoreMarks(block, extrasOf(node).marks, FORMAT);
  if (node.type !== "vds-toggle") { out.push(block.source && !reading.keep ? block : keepNode(block, node, reading)); return; }
  const kids = asArray(node.children).filter(isRecord), content = kids.find((child) => child.type === "vds-toggle-content");
  out.push(keepNode(block, { ...node, children: kids.map((child) => (child === content ? { ...child, children: [] } : child)) }, reading));
  for (const child of asArray(content?.children)) readNode(child, indentOf(block) + 1, out, reading, depth + 1);
}

/* ── Blocks: out ─────────────────────────────────────────────────────── */

interface Writing { allowed: ReadonlySet<string>; ordinals: number[]; blocks: EditorBlock[] }

/** The number of every numbered item, as the native editor counts them: per level, restarting after a block that is not deeper, or where an item says so. */
function ordinalsOf(blocks: EditorBlock[]): number[] {
  const counts: number[] = [];
  return blocks.map((block) => {
    const level = indentOf(block);
    counts.length = Math.min(counts.length, level + 1);
    if (block.type !== "number") { counts.length = Math.min(counts.length, level); return 0; }
    counts[level] = typeof block.startAt === "number" && Number.isFinite(block.startAt) ? Math.floor(block.startAt) : (counts[level] ?? 0) + 1;
    return counts[level]!;
  });
}

const withExtras = (node: Json, extras: Json): Json => (Object.keys(extras).length ? { ...node, $: { ...(isRecord(node.$) ? node.$ : null), vds: extras } } : node);
/** A source of another format rides along, so the document can go back to where it came from. */
const foreignOf = (block: EditorBlock): Json => (block.source && block.source.format !== FORMAT ? { source: block.source } : {});

function cellNode(cell: EditorTableCell, row: number, titled: boolean, allowed: ReadonlySet<string>): Json {
  const state = (row === 0 && titled ? 1 : 0) | (cell.header ? (row === 0 && !titled ? 1 : 2) : 0);
  const paragraph = element("paragraph", writeInline(cell, allowed), { format: cell.align && ALIGN.includes(cell.align) ? cell.align : "", textFormat: 0, textStyle: "" });
  return element("tablecell", [paragraph], { backgroundColor: fillCss(cell.background) ?? null, colSpan: asCount(cell.colSpan, 1, 1, 200), headerState: state, rowSpan: asCount(cell.rowSpan, 1, 1, 1000) });
}

const spanOf = (cell: Json) => ({ cols: asCount(cell.colSpan, 1, 1, 200), rows: asCount(cell.rowSpan, 1, 1, 1000) });
const stripCell = ({ id: _id, source: _source, ...cell }: EditorTableCell) => cell;

function tableNode(block: EditorBlock, indent: number, allowed: ReadonlySet<string>, old?: Json): Json {
  const rows = (asArray(block.table?.rows).filter(Array.isArray) as EditorTableCell[][]).slice(0, 5000), titled = block.table?.header === true;
  // The cells of the node this table was read from, by place, so a cell nobody edited keeps all it had.
  const oldRows = old ? asArray(old.children).filter(isRecord) : [];
  const before = old ? layout(oldRows.map((row) => asArray(row.children).filter(isRecord)), spanOf) : undefined;
  const wasTitled = oldRows.length > 0 && asArray(oldRows[0]!.children).filter(isRecord).every((cell) => asCount(cell.headerState, 0, 0, 3) & 1);
  // A cell another one spans stays in the native rows, empty. It is not written: the cell that spans it stands there.
  const covered = rows.map(() => new Set<number>());
  const children = rows.map((row, r) => {
    const cells: Json[] = [];
    row.forEach((cell, c) => {
      if (!isRecord(cell) || covered[r]!.has(c)) return;
      const cols = asCount(cell.colSpan, 1, 1, 200), tall = asCount(cell.rowSpan, 1, 1, 1000);
      if (cols > 1 || tall > 1) for (let y = r; y < Math.min(rows.length, r + tall); y++) for (let x = c; x < c + cols; x++) if (y !== r || x !== c) covered[y]!.add(x);
      const was = before?.at[r]?.[c];
      const same = was?.own && wasTitled === titled && deepEqual(stripCell(cellOf(was.cell, r, wasTitled, 0)), stripCell(cell));
      cells.push(same ? was.cell : { ...(was?.own ? shellOf(was.cell) : null), ...cellNode(cell, r, titled, allowed) });
    });
    const shell = oldRows[r] ? shellOf(oldRows[r]) : undefined;
    return { ...element("tablerow", cells), ...shell, children: cells };
  });
  const widths = asArray(block.table?.widths).filter((value): value is number => typeof value === "number" && value > 0);
  return { ...element("table", children), ...(old ? shellOf(old) : null), children, indent, type: "table", colWidths: widths.length ? widths : undefined };
}

/** The node of one block, new. `old` is the node it was read from: what it holds beyond the block's own fields is kept. */
function freshNode(block: EditorBlock, indent: number, writing: Writing, old?: Json): Json {
  const node = makeNode(block, indent, writing, old);
  // The block model has no direction, so the one the web editor set stays.
  if (old && old.type === node.type && "direction" in node && "direction" in old) node.direction = old.direction;
  return node;
}

function makeNode(block: EditorBlock, indent: number, writing: Writing, old?: Json): Json {
  const { allowed } = writing;
  const base: Json = old && typeof old.type === "string" ? shellOf(old) : {};
  const align = block.align && ALIGN.includes(block.align) ? block.align : "";
  const inline = () => writeInline(block, allowed);
  const carry = (): Json => {
    if (!allowed.has("vds-block")) return element("paragraph", writeInline({ text: asString(block.text) }, allowed), { indent, textFormat: 0, textStyle: "" });
    const { indent: _indent, ...rest } = block;
    return { type: "vds-block", version: 1, block: indent ? { ...rest, indent } : rest };
  };
  const heading = /^h[1-6]$/.test(block.type);
  if (heading && allowed.has("heading")) return { ...(base.type === "heading" ? base : null), ...element("heading", inline(), { format: align, indent, tag: block.type }) };
  switch (block.type) {
    case "paragraph": return { textFormat: 0, textStyle: "", ...(base.type === "paragraph" ? base : null), ...element("paragraph", inline(), { format: align, indent }) };
    case "quote": if (allowed.has("quote")) return { ...(base.type === "quote" ? base : null), ...element("quote", inline(), { format: align, indent }) }; break;
    case "callout": if (allowed.has("vds-callout")) return { ...(base.type === "vds-callout" ? base : null), ...element("vds-callout", inline(), { format: align, indent, tone: block.tone && TONES.includes(block.tone) ? block.tone : "info" }) }; break;
    case "code": if (allowed.has("code")) {
      const children: Json[] = [];
      for (const part of asString(block.text).split(/(\n|\t)/)) {
        if (part === "\n") children.push({ type: "linebreak", version: 1 });
        else if (part === "\t") children.push({ detail: 2, format: 0, mode: "normal", style: "", text: "\t", type: "tab", version: 1 });
        else if (part) children.push({ detail: 0, format: 0, mode: "normal", style: "", text: part, type: "text", version: 1 });
      }
      return { ...(base.type === "code" ? base : null), ...element("code", children, { indent, language: block.language || (base.type === "code" && !base.language ? base.language : undefined) }), ...(block.language ? { language: block.language } : null) };
    } break;
    case "divider": if (allowed.has("horizontalrule")) return withExtras({ ...(base.type === "horizontalrule" ? base : null), type: "horizontalrule", version: 1 }, { ...(indent ? { indent } : null), ...foreignOf(block) }); break;
    case "image": case "video": case "embed": {
      const src = block.type === "embed" ? (typeof block.src === "string" && /^(https?:)?\/\//i.test(block.src.trim()) && isSafeLinkUrl(block.src) ? block.src.trim() : "") : safeImageSource(block.src);
      if (!src || !allowed.has("vds-editor-media") || (block.type === "embed" && (block.kind || block.data))) return carry();
      const node: Json = { ...(base.type === "vds-editor-media" ? base : null), type: "vds-editor-media", version: 1, alt: asString(block.text), kind: block.type, src };
      for (const key of ["caption", "width", "aspectRatio"] as const) { if (block[key] !== undefined && block[key] !== "" && !(key === "width" && block.width === "full")) node[key] = block[key]; else delete node[key]; }
      const poster = block.type === "video" ? safeImageSource(block.poster) : "";
      const align = block.align && ALIGN.includes(block.align) ? block.align : "";
      return withExtras(node, { ...(indent ? { indent } : null), ...(poster ? { poster } : null), ...(align ? { align } : null), ...foreignOf(block) });
    }
    case "table": if (allowed.has("table")) return tableNode(block, indent, allowed, base.type === "table" ? old : undefined); break;
    default:
  }
  if (heading || block.type === "quote" || block.type === "callout" || block.type === "code") return { textFormat: 0, textStyle: "", ...element("paragraph", inline(), { format: align, indent }) };
  return carry();
}

/** The node of a block that is one node: the one it was read from while it still says the same, otherwise a new one. */
function blockNode(block: EditorBlock, base: number, writing: Writing): Json {
  const old = carried(block, FORMAT)?.node, indent = Math.max(0, indentOf(block) - base);
  if (isRecord(old)) {
    if (block.type === ("unknown" as EditorBlockType)) return old;
    const again = ownBlock(old, base, 0);
    if (again && sameBlock(again, block)) return old;
  }
  const node = freshNode(block, indent, writing, isRecord(old) ? old : undefined);
  if (node.type === "vds-block" || node.type === "horizontalrule" || node.type === "vds-editor-media") return node;
  const marks = otherMarks(block, FORMAT), extras = { ...foreignOf(block), ...(marks.length ? { marks } : null) };
  return Object.keys(extras).length ? withExtras(node, extras) : node;
}

function toggleNode(blocks: EditorBlock[], index: number, end: number, base: number, writing: Writing): Json {
  const block = blocks[index]!, old = carried(block, FORMAT)?.node, indent = Math.max(0, indentOf(block) - base);
  const inner = writeRange(blocks, index + 1, end, indentOf(block) + 1, writing);
  const kids = isRecord(old) ? asArray(old.children).filter(isRecord) : [];
  const title = kids.find((child) => child.type === "vds-toggle-title"), content = kids.find((child) => child.type === "vds-toggle-content");
  if (isRecord(old) && old.type === "vds-toggle" && title && content && sameBlock(toggleBlock(old, title, base, 0), block)) {
    return { ...old, children: kids.map((child) => (child === content ? { ...child, children: inner } : child)) };
  }
  const align = block.align && ALIGN.includes(block.align) ? block.align : "";
  return {
    ...(isRecord(old) && old.type === "vds-toggle" ? shellOf(old) : null),
    ...element("vds-toggle", [
      { ...(title ? shellOf(title) : null), ...element("vds-toggle-title", writeInline(block, writing.allowed), { format: align }) },
      { ...(content ? shellOf(content) : null), ...element("vds-toggle-content", inner) },
    ], { indent, open: !block.collapsed }),
    ...(block.group ? { group: block.group } : { group: undefined }),
  };
}

/** One list whose items sit at `level`, from `index`. Deeper items hang in an item of their own, as Lexical nests them. */
function listNode(blocks: EditorBlock[], index: number, end: number, level: number, nesting: number, writing: Writing): [Json, number] {
  const children: Json[] = [];
  let kind = "", at = index, value = 1, shell: Json | undefined, wrap: Json | undefined, start = 1;
  while (at < end) {
    const block = blocks[at]!, indent = indentOf(block), data = carried(block, FORMAT);
    if (!isList(block) || indent < level) break;
    if (indent > level) {
      const [inner, next] = listNode(blocks, at, end, level + 1, nesting + 1, writing);
      const hung = isRecord(inner.wrap) ? inner.wrap : undefined;
      if (!kind) kind = asString((inner.list as Json).listType, "bullet");
      // In a to-do list Lexical gives every item a state, also the one that only holds a list.
      children.push({ ...hung, ...element("listitem", [inner.list as Json], { indent: nesting, value, ...(kind === "check" ? { checked: hung?.checked === true } : null) }), ...(hung ? { direction: hung.direction, format: hung.format } : null) });
      at = next;
      continue;
    }
    // An item that says where its list starts ends the list before it.
    if (kind && (block.type !== kind || block.startAt !== undefined || isRecord(data?.list))) break;
    if (!kind) {
      kind = block.type;
      shell = isRecord(data?.list) ? data.list : undefined;
      wrap = isRecord(data?.wrap) ? data.wrap : undefined;
      start = kind === "number" ? writing.ordinals[writing.blocks.indexOf(block)] ?? 1 : shell ? asCount(shell.start, 1, 0, 1e9) : 1;
      value = start;
    }
    const old = data?.node;
    const same = isRecord(old) && sameBlock(itemBlock(old, kind, level, block.startAt, 0), block);
    const fresh = element("listitem", writeInline(block, writing.allowed), { format: block.align && ALIGN.includes(block.align) ? block.align : "", indent: nesting, value, ...(kind === "check" ? { checked: block.checked === true } : null) });
    children.push(same ? { ...old, indent: nesting, value } : { ...(isRecord(old) && old.type === "listitem" ? shellOf(old) : null), ...fresh, ...(kind === "check" ? null : { checked: undefined }) });
    value++;
    at++;
  }
  const list = { ...shell, ...element("list", children, { listType: kind || "bullet", start, tag: kind === "number" ? "ol" : "ul" }), ...(shell ? { direction: shell.direction, format: shell.format, indent: shell.indent } : null) };
  return [nesting ? { list, wrap } : list, at];
}

/** One past the blocks that belong to the toggle at `index`. */
function childrenEnd(blocks: EditorBlock[], index: number, end: number): number {
  const own = indentOf(blocks[index]);
  let at = index + 1;
  while (at < end && indentOf(blocks[at]) > own) at++;
  return at;
}

function writeRange(blocks: EditorBlock[], from: number, to: number, base: number, writing: Writing): Json[] {
  const out: Json[] = [];
  for (let i = from; i < to;) {
    const block = blocks[i]!;
    const kept = wholeAt(blocks, i, to, FORMAT);
    if (kept) { out.push(kept.whole); i += kept.span; continue; }
    const data = carried(block, FORMAT);
    if (data?.gone === true && blocks.length === 1 && data.sum === sumOf([block], FORMAT)) { i++; continue; }
    if (isList(block) && writing.allowed.has("list")) {
      const [list, next] = listNode(blocks, i, to, Math.min(base, indentOf(block)), 0, writing);
      out.push(list);
      i = next;
    } else if (block.type === "toggle" && writing.allowed.has("vds-toggle")) {
      const end = childrenEnd(blocks, i, to);
      out.push(toggleNode(blocks, i, end, base, writing));
      i = end;
    } else {
      out.push(blockNode(block, base, writing));
      i++;
    }
  }
  return out;
}

const cleanKeys = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/* ── The document ────────────────────────────────────────────────────── */

function finish(blocks: EditorBlock[], id: (wanted?: unknown) => string): void {
  for (const block of blocks) {
    block.id = id(block.id);
    for (const row of block.table?.rows ?? []) for (const cell of row) if (!cell.id) cell.id = id();
  }
}

/**
 * Reads a document stored by react-editor: its editor state as JSON or as
 * text. Never throws: what cannot be read gives an empty document. A node
 * with no block here is kept and written back by `toLexical`.
 */
export function fromLexical(stored: unknown): EditorValue {
  try {
    const state = scrub(readStored(stored));
    const root = isRecord(state) && isRecord(state.root) ? state.root : isRecord(state) && state.type === "root" ? state : undefined;
    if (!root || !Array.isArray(root.children)) return emptyValue();
    const id = idMaker(), blocks: EditorBlock[] = [];
    const check: Writing = { allowed: new Set(LEXICAL_NODES), ordinals: [], blocks: [] };
    const rebuilt = (slice: EditorBlock[]) => { check.blocks = slice; check.ordinals = ordinalsOf(slice); return cleanKeys(writeRange(slice, 0, slice.length, 0, check)); };
    let before = "";
    for (const node of root.children as unknown[]) {
      if (!isRecord(node)) continue;
      let slice: EditorBlock[] = [];
      readNode(node, 0, slice, { keep: false }, 0);
      finish(slice, (wanted) => asString(wanted));
      if (!slice.length || !deepEqual(rebuilt(slice), [node])) {
        slice = [];
        readNode(node, 0, slice, { keep: true }, 0);
        if (!slice.length) slice.push(unknownBlock(node));
        finish(slice, id);
        if (!deepEqual(rebuilt(slice), [node])) carryWhole(slice, FORMAT, node);
      } else finish(slice, id);
      // Two lists of a kind in a row stay two: the first item of the second says where it starts.
      const head = slice[0], last = blocks[blocks.length - 1];
      const kind = node.type === "list" ? listKind(node) : "";
      if (head && kind && kind === before && !carried(head, FORMAT)?.whole) {
        if (kind === "number" && head.type === "number") head.startAt ??= 1;
        else if (!isRecord(carried(head, FORMAT)?.list)) head.source = { format: FORMAT, data: { ...carried(head, FORMAT), list: shellOf(node) } };
      }
      before = kind;
      // A list that goes on counting after a block inside it says so in Lexical. The native editor counts on by itself, so the number is not kept twice.
      if (head && head.type === "number" && head.startAt !== undefined && !head.source && !isList(last)) {
        const { startAt, ...rest } = head;
        if (ordinalsOf([...blocks, rest as EditorBlock])[blocks.length] === startAt) delete head.startAt;
      }
      for (const block of slice) blocks.push(block);
    }
    if (!blocks.length) {
      // An empty root. The editor needs a block, and this one is not written while it stays empty.
      const only: EditorBlock = { id: id(), type: "paragraph", text: "", source: { format: FORMAT, data: { gone: true } } };
      (only.source!.data as Carried).sum = sumOf([only], FORMAT);
      blocks.push(only);
    }
    const first = blocks[0]!;
    const shell = shellOf(root), { root: _root, ...rest } = state as Json;
    if (!deepEqual(shell, ROOT) || Object.keys(rest).length) first.source = { format: FORMAT, data: { ...carried(first, FORMAT), root: shell, ...(Object.keys(rest).length ? { state: rest } : null) } };
    const value: EditorValue = { version: 1, blocks };
    // The last check is the whole document: when the blocks together do not give it back, it rides on the first block until something is edited.
    if (!deepEqual(toLexical(value), state)) first.source = { format: FORMAT, data: { ...carried(first, FORMAT), all: state as Json, allSum: sumOf(blocks, FORMAT) } };
    return value;
  } catch {
    return emptyValue();
  }
}

/**
 * Writes the document as Lexical editor state for react-editor. A block read
 * from Lexical and not edited since is written exactly as it was read. Only
 * node types in `options.nodes` are written, and no unsafe address.
 */
export function toLexical(value: EditorValue, options: LexicalOptions = {}): Json {
  try {
    const blocks = (isRecord(value) ? asArray(value.blocks) : []).filter((block): block is EditorBlock => isRecord(block) && typeof block.type === "string") as EditorBlock[];
    const first = carried(blocks[0], FORMAT);
    if (first && isRecord(first.all) && first.allSum === sumOf(blocks, FORMAT)) return first.all;
    const writing: Writing = { allowed: new Set(options.nodes ?? LEXICAL_NODES), ordinals: ordinalsOf(blocks), blocks };
    const children = scrub(writeRange(blocks, 0, blocks.length, 0, writing));
    return cleanKeys({ ...(isRecord(first?.state) ? first.state : null), root: { ...(isRecord(first?.root) ? first.root : ROOT), children } });
  } catch {
    return { root: { ...ROOT, children: [] } };
  }
}
