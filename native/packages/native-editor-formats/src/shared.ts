/* What both formats need: JSON helpers, the carrier in `source`, and addresses made safe before anything reads them. */
import type { EditorBlock, EditorMark, EditorSource, EditorValue } from "@virtari-packages/native-editor-document";
import { createBlockId, isSafeLinkUrl, MAX_INDENT, normalizeMarks, safeImageSource } from "./native";

export type Json = Record<string, unknown>;
export type WebFormat = "lexical" | "yoopta";

export const isRecord = (value: unknown): value is Json => typeof value === "object" && value !== null && !Array.isArray(value);
export const asArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
export const asString = (value: unknown, fallback = ""): string => (typeof value === "string" ? value : fallback);
/** A whole number in a range, or the fallback. */
export const asCount = (value: unknown, fallback: number, min = 0, max = 1000): number =>
  typeof value === "number" && Number.isFinite(value) ? Math.max(min, Math.min(max, Math.floor(value))) : fallback;

/** Nesting deeper than this is read as text: a hostile document cannot exhaust the stack. */
export const MAX_DEPTH = 64;
/** Stands in the text for an inline node that has no text of its own. */
export const OBJECT = "\uFFFC";

/** Equal as JSON, whatever the order of keys. A key that is undefined counts as absent. */
export function deepEqual(a: unknown, b: unknown, depth = 0): boolean {
  if (a === b) return true;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null || depth > 400) return false;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!deepEqual(a[i], b[i], depth + 1)) return false;
    return true;
  }
  const one = a as Json, two = b as Json;
  let count = 0;
  for (const key in one) {
    if (one[key] === undefined) continue;
    count++;
    if (!deepEqual(one[key], two[key], depth + 1)) return false;
  }
  for (const key in two) if (two[key] !== undefined) count--;
  return count === 0;
}

/** JSON text as a value, or undefined. Never throws. */
export function parseJson(text: string): unknown {
  const trimmed = text.trim();
  if (!trimmed || !/^[[{"]/.test(trimmed)) return undefined;
  try { return JSON.parse(trimmed) as unknown; } catch { return undefined; }
}

/** The object a stored document is, whether it was stored as text or as JSON. */
export function readStored(stored: unknown): unknown {
  if (typeof stored !== "string") return stored;
  const parsed = parseJson(stored);
  // A document stored twice as text.
  return typeof parsed === "string" ? parseJson(parsed) : parsed;
}

/* ── Addresses ───────────────────────────────────────────────────────── */

const LINK_KEYS = new Set(["url", "href", "embedUrl", "authorUrl", "link"]);
const MEDIA_KEYS = new Set(["src", "poster", "avatar", "thumbnailUrl", "srcSet"]);
const safeValue = (key: string, value: string): string => {
  if (LINK_KEYS.has(key)) return isSafeLinkUrl(value) ? value : "";
  if (key === "srcSet") return value.split(",").every((part) => safeImageSource(part.trim().split(/\s+/)[0]) !== "" || !part.trim()) ? value : "";
  return safeImageSource(value) || (value.trim() ? "" : value);
};

/**
 * The same JSON with every address that could run code emptied, wherever it
 * sits, so no later step can hand one on. Returns the value itself when it
 * holds none, which is what keeps a clean document equal to what was stored.
 */
export function scrub<T>(value: T, depth = 0): T {
  if (typeof value !== "object" || value === null) return value;
  // Deeper than any real document: left out, since it would go unchecked.
  if (depth > 400) return null as T;
  if (Array.isArray(value)) {
    let copy: unknown[] | null = null;
    for (let i = 0; i < value.length; i++) {
      const item: unknown = value[i], clean = scrub(item, depth + 1);
      if (clean !== item) { copy ??= value.slice(); copy[i] = clean; }
    }
    return (copy ?? value) as T;
  }
  let copy: Json | null = null;
  const record = value as Json;
  for (const key in record) {
    const item = record[key];
    const clean = typeof item === "string" ? (LINK_KEYS.has(key) || MEDIA_KEYS.has(key) ? safeValue(key, item) : item) : scrub(item, depth + 1);
    if (clean !== item) { copy ??= { ...record }; copy[key] = clean; }
  }
  return (copy ?? value) as T;
}

/* ── The carrier ─────────────────────────────────────────────────────── */

/** What `source` holds for a block read from a web document. */
export interface Carried extends Json {
  /** The node or block this one was read from. Written back as it is while the block still says the same. */
  node?: Json;
  /** A top-level node that the blocks from here on could not rebuild exactly: it is written back whole while they are unchanged. */
  whole?: Json;
  span?: number;
  sum?: string;
}

export const carried = (unit: { source?: EditorSource } | undefined, format: WebFormat): Carried | undefined =>
  unit?.source?.format === format && isRecord(unit.source.data) ? (unit.source.data as Carried) : undefined;

export const withSource = <T extends { source?: EditorSource }>(unit: T, format: WebFormat, data: Carried): T => ({ ...unit, source: { format, data } });

/** A block as it compares: without its id, its carrier, and the ids and carriers of its cells and items. */
export function bare(block: EditorBlock): Json {
  const { id: _id, source: _source, ...rest } = block;
  const out: Json = rest;
  if (block.table) out.table = { ...block.table, rows: block.table.rows.map((row) => row.map(({ id: _cell, source: _from, ...cell }) => cell)) };
  if (block.items) out.items = block.items.map(({ id: _item, source: _from, ...item }) => item);
  return out;
}
export const sameBlock = (a: EditorBlock, b: EditorBlock) => deepEqual(bare(a), bare(b));

/** A short fingerprint of text. Two 32-bit sums, so an edit is not missed by chance. */
export function fingerprint(text: string): string {
  let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 0x01000193);
    b = (Math.imul(b, 33) + code) | 0;
  }
  return `${(a >>> 0).toString(36)}.${(b >>> 0).toString(36)}.${text.length.toString(36)}`;
}

/** Stable JSON: keys in order, so equal values give equal text. */
function stable(value: unknown, depth = 0): string {
  if (typeof value !== "object" || value === null || depth > 400) return JSON.stringify(value) ?? "null";
  if (Array.isArray(value)) return `[${value.map((item) => stable(item, depth + 1)).join(",")}]`;
  const record = value as Json;
  return `{${Object.keys(record).filter((key) => record[key] !== undefined).sort().map((key) => `${JSON.stringify(key)}:${stable(record[key], depth + 1)}`).join(",")}}`;
}

/** The fingerprint of a run of blocks, without their ids and without what the first one carries for more than itself. */
export function sumOf(blocks: EditorBlock[], format: WebFormat): string {
  return fingerprint(stable(blocks.map((block, index) => {
    const data = index === 0 ? carried(block, format) : undefined;
    if (!data) return { ...block, id: undefined };
    const { whole: _whole, span: _span, sum: _sum, root: _root, state: _state, all: _all, allSum: _allSum, ...rest } = data;
    return { ...block, id: undefined, source: Object.keys(rest).length ? { format, data: rest } : undefined };
  })));
}

/** Puts a node that its blocks cannot rebuild on the first of them. */
export function carryWhole(blocks: EditorBlock[], format: WebFormat, whole: Json): void {
  const first = blocks[0];
  if (!first) return;
  const sum = sumOf(blocks, format);
  first.source = { format, data: { ...carried(first, format), whole, span: blocks.length, sum } };
}

/** The whole node a block carries when the blocks it stands for are unchanged, and how many they are. */
export function wholeAt(blocks: EditorBlock[], index: number, end: number, format: WebFormat): { whole: Json; span: number } | null {
  const data = carried(blocks[index], format);
  if (!data || !isRecord(data.whole) || typeof data.span !== "number" || data.span < 1 || index + data.span > end) return null;
  return sumOf(blocks.slice(index, index + data.span), format) === data.sum ? { whole: data.whole, span: data.span } : null;
}

/* ── Ids ─────────────────────────────────────────────────────────────── */

/** Gives every block an id of its own: the stored one when it is a string seen for the first time, otherwise a new one. */
export function idMaker(): (wanted?: unknown) => string {
  const seen = new Set<string>();
  return (wanted) => {
    let id = typeof wanted === "string" && wanted && wanted.length <= 200 && !seen.has(wanted) ? wanted : createBlockId();
    while (seen.has(id)) id = createBlockId();
    seen.add(id);
    return id;
  };
}

/* ── Text ────────────────────────────────────────────────────────────── */

/** The text inside a node of either format, for a block shown as a note and for search. */
export function flatten(node: unknown, depth = 0, budget = { left: 2000 }): string {
  if (budget.left <= 0 || depth > MAX_DEPTH) return "";
  if (Array.isArray(node)) return node.map((child) => flatten(child, depth + 1, budget)).join("");
  if (!isRecord(node)) return "";
  if (typeof node.text === "string" && !Array.isArray(node.children)) { const text = node.text.slice(0, budget.left); budget.left -= text.length; return text; }
  if (node.type === "linebreak") return "\n";
  return flatten(node.children ?? node.value, depth + 1, budget);
}

export const emptyValue = (): EditorValue => ({ version: 1, blocks: [{ id: createBlockId(), type: "paragraph", text: "" }] });

/** A mark outside the editor's own kinds. With `node` its range is that inline node, whole; with `props` the text in its range also carries them. */
export const SOURCE_MARK = "source" as EditorMark["type"];

/** The marks only another format can write. They ride beside the block, so that format gets them back. */
export const otherMarks = (block: EditorBlock, format: string): EditorMark[] =>
  (Array.isArray(block.marks) ? block.marks : []).filter((mark) => mark.type === SOURCE_MARK && isRecord(mark.source) && mark.source.format !== format);

/** Puts back the marks `otherMarks` set aside. A range the text no longer has is left out. */
export function restoreMarks(block: EditorBlock, marks: unknown, format: string): void {
  const length = asString(block.text).length, back: EditorMark[] = [];
  for (const mark of asArray(marks).slice(0, 2000)) {
    if (!isRecord(mark) || mark.type !== SOURCE_MARK || !isRecord(mark.source) || typeof mark.source.format !== "string" || mark.source.format === format) continue;
    const start = mark.start, end = mark.end;
    if (typeof start !== "number" || typeof end !== "number" || !Number.isInteger(start) || !Number.isInteger(end) || start < 0 || end <= start || end > length) continue;
    back.push({ type: SOURCE_MARK, start, end, source: mark.source as unknown as EditorMark["source"] } as EditorMark);
  }
  if (back.length) block.marks = [...(block.marks ?? []), ...back];
}

export interface Piece {
  text: string;
  marks: EditorMark[];
}
/** The pieces of a text between the edges of its marks. A range that stands for one inline node is never cut. */
export function piecesOf(text: string, marks: EditorMark[] | undefined, isUnit: (mark: EditorMark) => boolean): Piece[] {
  const list = (marks ?? []).filter((mark) => mark && typeof mark.start === "number" && typeof mark.end === "number" && mark.end > mark.start && mark.start < text.length && mark.end > 0);
  if (!list.length) return text ? [{ text, marks: [] }] : [];
  const units = list.filter(isUnit);
  const inside = (cut: number) => units.some((unit) => cut > unit.start && cut < unit.end);
  const cuts = [...new Set([0, text.length, ...list.flatMap((mark) => [Math.max(0, mark.start), Math.min(text.length, mark.end)])])].filter((cut) => !inside(cut)).sort((a, b) => a - b);
  const pieces: Piece[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const from = cuts[i]!, to = cuts[i + 1]!;
    pieces.push({ text: text.slice(from, to), marks: list.filter((mark) => mark.start <= from && mark.end >= to) });
  }
  return pieces;
}

/** Where each cell of a table sits once the cells that span are laid out. */
export function layout<T>(rows: T[][], span: (cell: T) => { cols: number; rows: number }): { at: Array<Array<{ cell: T; own: boolean } | undefined>>; width: number } {
  const at: Array<Array<{ cell: T; own: boolean } | undefined>> = rows.map(() => []);
  let width = 0, budget = 200000;
  rows.forEach((row, r) => {
    let column = 0;
    for (const cell of row) {
      while (at[r]![column]) column++;
      if (column >= 200) break;
      const { cols, rows: tall } = span(cell);
      // A hostile table cannot ask for more places than a real one has.
      if ((budget -= cols * Math.min(rows.length - r, tall)) < 0) break;
      for (let y = r; y < Math.min(rows.length, r + tall); y++) for (let x = column; x < column + cols; x++) if (!at[y]![x]) at[y]![x] = { cell, own: y === r && x === column };
      column += cols;
    }
    width = Math.max(width, at[r]!.length);
  });
  return { at, width };
}


/* ── A block from outside ────────────────────────────────────────────── */

const STRINGS = ["language", "src", "caption", "width", "align", "tone", "kind", "poster", "group"];
const NUMBERS = ["aspectRatio", "bytes", "startAt"];
const FLAGS = ["checked", "collapsed"];

/** A text with marks that fit it. Marks without a range, and links without an address, are left out. */
export function tidyText(unit: Json): Json {
  const words = asString(unit.text);
  const marks = asArray(unit.marks).filter((mark): mark is Json => isRecord(mark) && typeof mark.type === "string" && Number.isFinite(mark.start) && Number.isFinite(mark.end) && (mark.type !== "link" || (typeof mark.href === "string" && mark.href !== "")));
  const fitted = normalizeMarks(marks.map((mark) => ({ ...mark, start: Math.floor(mark.start as number), end: Math.floor(mark.end as number) })) as unknown as EditorMark[], words.length)
    .filter((mark) => mark.start >= 0 && mark.end <= words.length && mark.end > mark.start);
  const { marks: _marks, ...rest } = unit;
  return fitted.length ? { ...rest, text: words, marks: fitted } : { ...rest, text: words };
}

/**
 * A block that came from outside, made safe to hand to the editor and to the
 * writers: it has a type and text, marks fit their text, and each known field
 * holds the kind of value the editor expects. Null when it is not a block.
 * The id is left as it came.
 */
export function tidyBlock(item: unknown): EditorBlock | null {
  if (!isRecord(item) || typeof item.type !== "string" || !item.type) return null;
  const block = tidyText(item);
  for (const key of STRINGS) if (block[key] !== undefined && typeof block[key] !== "string") delete block[key];
  for (const key of NUMBERS) if (block[key] !== undefined && !(typeof block[key] === "number" && Number.isFinite(block[key]))) delete block[key];
  for (const key of FLAGS) if (block[key] !== undefined && typeof block[key] !== "boolean") delete block[key];
  if (block.data !== undefined && !isRecord(block.data)) delete block.data;
  if (block.source !== undefined && !(isRecord(block.source) && typeof block.source.format === "string" && isRecord(block.source.data))) delete block.source;
  if (block.indent !== undefined) {
    const indent = typeof block.indent === "number" && block.indent > 0 ? Math.min(MAX_INDENT, Math.floor(block.indent)) : 0;
    if (indent) block.indent = indent; else delete block.indent;
  }
  if (block.table !== undefined) {
    const table = isRecord(block.table) ? block.table : {};
    const rows = (asArray(table.rows).filter(Array.isArray) as unknown[][]).slice(0, 2000);
    const width = Math.min(200, Math.max(0, ...rows.map((row) => row.length)));
    if (!width) delete block.table;
    else block.table = { ...table, header: table.header === true ? true : undefined, widths: Array.isArray(table.widths) && table.widths.every((size) => typeof size === "number" && size > 0 && Number.isFinite(size)) ? table.widths : undefined, rows: rows.map((row) => Array.from({ length: width }, (_, column) => { const cell = row[column]; return isRecord(cell) ? { ...tidyText(cell), id: asString(cell.id) || createBlockId() } : { id: createBlockId(), text: "" }; })) };
  }
  if (block.items !== undefined) {
    block.items = asArray(block.items).filter(isRecord).map((part) => {
      const { title, body, image, ...rest } = part;
      if (isRecord(image) && typeof image.src === "string") rest.image = { ...image, alt: asString(image.alt), aspectRatio: typeof image.aspectRatio === "number" && image.aspectRatio > 0 && Number.isFinite(image.aspectRatio) ? image.aspectRatio : undefined };
      return { ...rest, id: asString(part.id) || createBlockId(), ...(isRecord(title) ? { title: tidyText(title) } : null), ...(isRecord(body) ? { body: tidyText(body) } : null) };
    });
  }
  return block as unknown as EditorBlock;
}
