/* Blocks and every change to them, as plain functions. Nothing here knows about React. */
import { joinText, sliceText, withMarks } from "./marks";
import { MAX_INDENT, type EditorBlock, type EditorBlockType, type EditorItem, type EditorTable, type EditorTableAction, type EditorTableCell, type EditorText, type EditorValue } from "./types";

export * from "./types";
export * from "./marks";

const NO_TEXT: readonly EditorBlockType[] = ["divider", "image", "table", "embed", "video", "file", "math", "toc", "tabs", "steps", "carousel"];
/** Blocks made of items: panels, steps or slides. */
export const isItemBlock = (block: Pick<EditorBlock, "type">) => block.type === "tabs" || block.type === "steps" || block.type === "carousel";
export const TEXT_BLOCKS: readonly EditorBlockType[] = ["paragraph", "h1", "h2", "h3", "h4", "h5", "h6", "bullet", "number", "check", "quote", "callout", "toggle", "code"];
/** True for a block that is one text input. A type from a later release is not: its text is not ours to edit. */
export const isTextBlock = (block: Pick<EditorBlock, "type">) => TEXT_BLOCKS.includes(block.type);
/** True for a type this release does not know. Such a block is shown as a note, moved and saved whole, and never changed. */
export const isUnknownBlock = (block: Pick<EditorBlock, "type">) => !isTextBlock(block) && !NO_TEXT.includes(block.type);
export const isListBlock = (block: Pick<EditorBlock, "type">) => block.type === "bullet" || block.type === "number" || block.type === "check";
/** 1 to 6 for a heading, otherwise 0. */
export const headingLevel = (type: EditorBlockType) => (/^h[1-6]$/.test(type) ? Number(type[1]) : 0);
const indentOf = (block: EditorBlock | undefined) => block?.indent ?? 0;

let counter = 0;
export function createBlockId(): string {
  counter += 1;
  return `b${Date.now().toString(36)}${counter.toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

export function createBlock(type: EditorBlockType = "paragraph", fields: Partial<Omit<EditorBlock, "type">> = {}): EditorBlock {
  return { id: createBlockId(), type, text: "", ...fields };
}

/** A document with one empty paragraph, or with the blocks given. */
export function createEditorValue(blocks?: Array<Partial<EditorBlock> & { type?: EditorBlockType }>): EditorValue {
  const list = (blocks ?? []).map(({ type, ...fields }) => createBlock(type, fields));
  return { version: 1, blocks: list.length ? list : [createBlock()] };
}

const withIndent = (block: EditorBlock, indent: number): EditorBlock => {
  const { indent: _old, ...rest } = block;
  return indent > 0 ? { ...rest, indent: Math.min(MAX_INDENT, indent) } : rest;
};

/* ── Enter and Backspace ─────────────────────────────────────────────── */

/** What follows a block when Enter is pressed at its end. */
function follower(block: EditorBlock): EditorBlock {
  const type: EditorBlockType = isListBlock(block) || block.type === "quote" ? block.type : "paragraph";
  const next = createBlock(type, type === "check" ? { checked: false } : {});
  if (block.align) next.align = block.align;
  return withIndent(next, indentOf(block) + (block.type === "toggle" && !block.collapsed ? 1 : 0));
}

/**
 * Enter at `at`. An empty list item steps out one level, then turns into a
 * paragraph, as an empty quote, heading or callout does. Enter at the very
 * start pushes the block down. Returns the blocks that replace the one given
 * and the block that takes the caret.
 */
export function splitBlock(block: EditorBlock, at: number): { blocks: EditorBlock[]; focus: string } {
  if (!block.text && (block.type !== "paragraph" || indentOf(block) > 0)) {
    const out = (isListBlock(block) || block.type === "paragraph") && indentOf(block) > 0;
    const plain = out ? withIndent(block, indentOf(block) - 1) : withIndent({ id: block.id, type: "paragraph", text: "" }, indentOf(block));
    return { blocks: [plain], focus: plain.id };
  }
  if (at === 0 && block.text) {
    const above = withIndent(createBlock(isListBlock(block) || block.type === "quote" ? block.type : "paragraph", block.type === "check" ? { checked: false } : {}), indentOf(block));
    return { blocks: [above, block], focus: block.id };
  }
  const { marks: _marks, ...rest } = block;
  const head: EditorBlock = { ...rest, ...sliceText(block, 0, at) };
  const tail: EditorBlock = { ...follower(block), ...sliceText(block, at, block.text.length) };
  return { blocks: [head, tail], focus: tail.id };
}

/** Joins `block` onto the end of `previous`. The caret belongs at the old end of `previous`. */
export function mergeBlocks(previous: EditorBlock, block: EditorBlock): EditorBlock {
  if (previous.type === "code") return { ...previous, text: previous.text + block.text };
  const { marks: _marks, ...rest } = previous;
  return { ...rest, ...joinText(previous, block) };
}

/** Changes what a block is and drops what the new type cannot hold. */
export function setBlockType(block: EditorBlock, type: EditorBlockType): EditorBlock {
  const next: EditorBlock = { id: block.id, type, text: NO_TEXT.includes(type) && type !== "math" ? "" : block.text };
  const marked = type !== "code" && !NO_TEXT.includes(type);
  if (block.marks && marked) next.marks = block.marks;
  if (block.align && marked) next.align = block.align;
  if (block.indent) next.indent = block.indent;
  if (type === "check") next.checked = block.checked ?? false;
  if (type === "code" && block.language) next.language = block.language;
  if (type === "callout") next.tone = block.tone ?? "info";
  if (type === "table") next.table = block.table ?? createTable(3, 3);
  if (type === "tabs" || type === "steps" || type === "carousel") next.items = block.items ?? [createItem(), createItem()];
  return next;
}

const SHORTCUTS: Array<[RegExp, EditorBlockType]> = [
  [/^# $/, "h1"], [/^## $/, "h2"], [/^### $/, "h3"], [/^#### $/, "h4"], [/^##### $/, "h5"], [/^###### $/, "h6"],
  [/^[-*+] $/, "bullet"], [/^1[.)] $/, "number"], [/^\[ ?\] $/, "check"], [/^\[x\] $/i, "check"], [/^> $/, "quote"], [/^>> $/, "toggle"],
  [/^```$/, "code"], [/^---$/, "divider"],
];
/** The block type a paragraph turns into when its text has just become a Markdown prefix. */
export function shortcutFor(text: string): EditorBlockType | null {
  return SHORTCUTS.find(([pattern]) => pattern.test(text))?.[1] ?? null;
}

/* ── Nesting ─────────────────────────────────────────────────────────── */

/** One past the last block that belongs to the block at `index`: those after it that are indented further. */
export function childrenEnd(blocks: EditorBlock[], index: number): number {
  const own = indentOf(blocks[index]);
  let end = index + 1;
  while (end < blocks.length && indentOf(blocks[end]) > own) end++;
  return end;
}

/** Ids of the blocks a collapsed toggle hides. */
export function hiddenBlocks(blocks: EditorBlock[]): Set<string> {
  const hidden = new Set<string>();
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]!;
    if (block.type !== "toggle" || !block.collapsed || hidden.has(block.id)) continue;
    for (let j = i + 1, end = childrenEnd(blocks, i); j < end; j++) hidden.add(blocks[j]!.id);
  }
  return hidden;
}

/**
 * Moves a block one level in or out, with everything nested under it. A block
 * goes at most one level deeper than the block above it.
 */
export function indentBlock(value: EditorValue, id: string, by: 1 | -1): EditorValue {
  const { blocks } = value;
  const index = blocks.findIndex((block) => block.id === id);
  const block = blocks[index];
  if (!block) return value;
  const now = indentOf(block), limit = index > 0 ? Math.min(MAX_INDENT, indentOf(blocks[index - 1]) + 1) : 0;
  const next = by > 0 ? Math.min(limit, now + 1) : Math.max(0, now - 1);
  if (next === now) return value;
  const end = childrenEnd(blocks, index);
  return { ...value, blocks: blocks.map((item, i) => (i >= index && i < end ? withIndent(item, indentOf(item) + next - now) : item)) };
}

/** The number of every numbered item: its place among the numbered items of its level. 0 for other blocks. */
export function ordinalsOf(blocks: EditorBlock[]): number[] {
  const counts: number[] = [];
  return blocks.map((block) => {
    const level = indentOf(block);
    counts.length = Math.min(counts.length, level + 1);
    if (block.type !== "number") { counts.length = Math.min(counts.length, level); return 0; }
    // Only the item that opens a list says where it starts.
    counts[level] = counts[level] === undefined ? startOf(block) : counts[level]! + 1;
    return counts[level]!;
  });
}
const startOf = (block: EditorBlock) => (typeof block.startAt === "number" && Number.isFinite(block.startAt) ? Math.max(0, Math.floor(block.startAt)) : 1);
export const ordinalOf = (blocks: EditorBlock[], index: number): number => ordinalsOf(blocks)[index] ?? 0;

const roman = (n: number) => {
  let out = "";
  for (const [value, letters] of [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]] as const) {
    while (n >= value) { out += letters; n -= value; }
  }
  return out;
};
const letters = (n: number) => {
  let out = "";
  for (; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(97 + ((n - 1) % 26)) + out;
  return out;
};
/** What is shown beside a numbered item: 1. at the first level, a. at the second, i. at the third, then again. */
export function ordinalLabel(ordinal: number, indent = 0): string {
  return `${indent % 3 === 0 ? ordinal : indent % 3 === 1 ? letters(ordinal) : roman(ordinal)}.`;
}

/* ── Moving, copying, removing ───────────────────────────────────────── */

export function moveBlock(value: EditorValue, from: number, to: number): EditorValue {
  if (from === to || from < 0 || to < 0 || from >= value.blocks.length || to >= value.blocks.length) return value;
  const blocks = [...value.blocks];
  const [block] = blocks.splice(from, 1);
  blocks.splice(to, 0, block!);
  return { ...value, blocks };
}

/** Puts a block before or after another. A collapsed toggle takes its hidden children along, and nothing lands inside one. */
export function moveBlockNear(value: EditorValue, id: string, target: string, place: "before" | "after"): EditorValue {
  const { blocks } = value;
  const from = blocks.findIndex((block) => block.id === id);
  if (from < 0 || id === target) return value;
  const carried = (index: number) => (blocks[index]!.type === "toggle" && blocks[index]!.collapsed ? childrenEnd(blocks, index) : index + 1);
  const moved = blocks.slice(from, carried(from));
  if (moved.some((block) => block.id === target)) return value;
  const rest = blocks.filter((block) => !moved.includes(block));
  const at = rest.findIndex((block) => block.id === target);
  if (at < 0) return value;
  const end = place === "after" ? (rest[at]!.type === "toggle" && rest[at]!.collapsed ? childrenEnd(rest, at) : at + 1) : at;
  return { ...value, blocks: [...rest.slice(0, end), ...moved, ...rest.slice(end)] };
}

/** Moves the chosen blocks one place up or down, keeping their order. */
export function moveBlocks(value: EditorValue, ids: Iterable<string>, by: 1 | -1): EditorValue {
  const chosen = new Set(ids), blocks = [...value.blocks];
  const order = blocks.map((block, index) => (chosen.has(block.id) ? index : -1)).filter((index) => index >= 0);
  if (!order.length || (by < 0 ? order[0] === 0 : order[order.length - 1] === blocks.length - 1)) return value;
  for (const index of by < 0 ? order : order.reverse()) [blocks[index], blocks[index + by]] = [blocks[index + by]!, blocks[index]!];
  return { ...value, blocks };
}

const freshTable = (table: EditorTable): EditorTable => ({ ...table, rows: table.rows.map((row) => row.map((cell) => ({ ...cell, id: createBlockId() }))) });
/** A copy with new ids, safe to put in the same document. */
export const cloneBlock = (block: EditorBlock): EditorBlock => ({
  ...block, id: createBlockId(), ...(block.table ? { table: freshTable(block.table) } : null), ...(block.items ? { items: block.items.map((item) => ({ ...item, id: createBlockId() })) } : null),
});

/** Copies the chosen blocks, each run placed after its last block. */
export function duplicateBlocks(value: EditorValue, ids: Iterable<string>): EditorValue {
  const chosen = new Set(ids), blocks: EditorBlock[] = [];
  let run: EditorBlock[] = [];
  for (const block of value.blocks) {
    if (!chosen.has(block.id) && run.length) { blocks.push(...run.map(cloneBlock)); run = []; }
    blocks.push(block);
    if (chosen.has(block.id)) run.push(block);
  }
  return { ...value, blocks: [...blocks, ...run.map(cloneBlock)] };
}

/** Removes blocks. A document is never left without one. */
export function removeBlocks(value: EditorValue, ids: Iterable<string>): EditorValue {
  const chosen = new Set(ids);
  const blocks = value.blocks.filter((block) => !chosen.has(block.id));
  return { ...value, blocks: blocks.length ? blocks : [createBlock()] };
}

/* ── Units: a block's text, or one cell of a table ───────────────────── */

export const cellKey = (block: string, cell: string) => `${block}/${cell}`;
/** The key of the title or the body of an item of `tabs`, `steps` or a `carousel`. */
export const itemKey = (block: string, item: string, part: "title" | "body") => `${block}/${item}:${part}`;
export const createItem = (fields: Partial<EditorItem> = {}): EditorItem => ({ id: createBlockId(), title: { text: "" }, body: { text: "" }, ...fields });

export interface EditorUnit {
  key: string;
  block: EditorBlock;
  index: number;
  /** Set when the unit is a table cell. */
  cell?: { row: number; column: number };
  /** Set when the unit is the title or the body of an item. */
  item?: { index: number; part: "title" | "body" };
  text: EditorText;
}
const NO_WORDS: EditorText = { text: "" };

/** Finds what a key names: a block by its id, or a cell by `block/cell`. */
export function getUnit(value: EditorValue, key: string | null | undefined): EditorUnit | null {
  if (!key) return null;
  let index = value.blocks.findIndex((block) => block.id === key);
  if (index >= 0) return { key, block: value.blocks[index]!, index, text: value.blocks[index]! };
  const cut = key.lastIndexOf("/");
  if (cut < 0) return null;
  const owner = key.slice(0, cut), id = key.slice(cut + 1);
  index = value.blocks.findIndex((block) => block.id === owner);
  const owned = value.blocks[index];
  if (owned?.items) {
    const part = id.endsWith(":title") ? "title" : id.endsWith(":body") ? "body" : null;
    const at = part ? owned.items.findIndex((item) => `${item.id}:${part}` === id) : -1;
    return part && at >= 0 ? { key, block: owned, index, item: { index: at, part }, text: owned.items[at]![part] ?? NO_WORDS } : null;
  }
  const rows = owned?.table?.rows;
  if (!rows) return null;
  for (let row = 0; row < rows.length; row++) {
    const column = rows[row]!.findIndex((cell) => cell.id === id);
    if (column >= 0) return { key, block: value.blocks[index]!, index, cell: { row, column }, text: rows[row]![column]! };
  }
  return null;
}

/** The block with the unit's text replaced. */
export function withUnitText(unit: EditorUnit, next: EditorText): EditorBlock {
  if (unit.item) {
    const { index, part } = unit.item;
    const words: EditorText = next.marks?.length ? { text: next.text, marks: next.marks } : { text: next.text };
    return { ...unit.block, items: unit.block.items!.map((item, i) => (i === index ? { ...item, [part]: words } : item)) };
  }
  if (!unit.cell) {
    const { marks: _marks, ...rest } = unit.block;
    return { ...rest, text: next.text, ...(next.marks?.length ? { marks: next.marks } : null) };
  }
  const { row, column } = unit.cell, table = unit.block.table!;
  // Spans, color and the rest of the cell stay: only its words change.
  const { marks: _old, ...kept } = table.rows[row]![column]!;
  const cell: EditorTableCell = { ...kept, text: next.text, ...(next.marks?.length ? { marks: next.marks } : null) };
  return { ...unit.block, table: { ...table, rows: table.rows.map((cells, r) => (r === row ? cells.map((old, c) => (c === column ? cell : old)) : cells)) } };
}

export function replaceBlock(value: EditorValue, id: string, blocks: EditorBlock[]): EditorValue {
  return { ...value, blocks: value.blocks.flatMap((block) => (block.id === id ? blocks : [block])) };
}

/* ── Tables ──────────────────────────────────────────────────────────── */

const cell = (text = ""): EditorTableCell => ({ id: createBlockId(), text });

export function createTable(rows = 3, columns = 3, header = true): EditorTable {
  return { header, rows: Array.from({ length: Math.max(1, rows) }, () => Array.from({ length: Math.max(1, columns) }, () => cell())) };
}

const moved = <T,>(list: T[], from: number, to: number): T[] => {
  if (from === to || from < 0 || to < 0 || from >= list.length || to >= list.length) return list;
  const next = [...list];
  next.splice(to, 0, next.splice(from, 1)[0]!);
  return next;
};

/** Where a cell is drawn from: itself, or the merged cell that covers it. */
export interface EditorCellPlace { row: number; column: number; rowSpan: number; colSpan: number }

/**
 * For every cell, the merged cell it belongs to, with spans cut to what the table holds. A cell that is its own place is drawn;
 * the others are covered. Where two merges claim the same cell the first one keeps it.
 */
export function tableLayout(table: EditorTable): EditorCellPlace[][] {
  const { rows } = table, width = rows[0]?.length ?? 0;
  const places: EditorCellPlace[][] = rows.map(() => new Array<EditorCellPlace>(width));
  for (let r = 0; r < rows.length; r++) {
    for (let c = 0; c < width; c++) {
      if (places[r]![c]) continue;
      const own = rows[r]![c];
      let colSpan = Math.max(1, Math.min(width - c, Math.floor(own?.colSpan ?? 1) || 1));
      const rowSpan = Math.max(1, Math.min(rows.length - r, Math.floor(own?.rowSpan ?? 1) || 1));
      for (let x = c + 1; x < c + colSpan; x++) if (places[r]![x]) { colSpan = x - c; break; }
      const place = { row: r, column: c, rowSpan, colSpan };
      for (let y = r; y < r + rowSpan; y++) for (let x = c; x < c + colSpan; x++) places[y]![x] ??= place;
    }
  }
  return places;
}
const isAnchor = (places: EditorCellPlace[][], row: number, column: number) => places[row]?.[column]?.row === row && places[row]?.[column]?.column === column;

/** The cell with its spans set, and the fields dropped when a span is 1. */
const spanned = (cell: EditorTableCell, rowSpan: number, colSpan: number): EditorTableCell => {
  const { rowSpan: _r, colSpan: _c, ...rest } = cell;
  return { ...rest, ...(rowSpan > 1 ? { rowSpan } : null), ...(colSpan > 1 ? { colSpan } : null) };
};
const joined = (a: EditorTableCell, b: EditorTableCell): EditorTableCell => {
  if (!b.text) return a;
  const { marks: _marks, text: _text, ...rest } = a;
  return { ...rest, ...joinText(a.text ? joinText(a, { text: " " }) : a, b) };
};

/** True when the action would cut a merged cell in two, so it is not done: rows and columns move only when no merge crosses them. */
export function tableActionBlocked(table: EditorTable, action: EditorTableAction, row: number, column: number): boolean {
  const places = tableLayout(table), height = table.rows.length, width = table.rows[0]?.length ?? 0;
  const tall = (r: number) => places[r]?.some((place) => place.rowSpan > 1) ?? false;
  const wide = (c: number) => places.some((cells) => (cells[c]?.colSpan ?? 1) > 1);
  const at = places[row]?.[column];
  switch (action) {
    case "rowUp": return row < 1 || tall(row) || tall(row - 1);
    case "rowDown": return row >= height - 1 || tall(row) || tall(row + 1);
    case "columnBack": return column < 1 || wide(column) || wide(column - 1);
    case "columnForward": return column >= width - 1 || wide(column) || wide(column + 1);
    case "removeRow": return height < 2;
    case "removeColumn": return width < 2;
    case "mergeRight": { const next = at && places[at.row]?.[at.column + at.colSpan]; return !at || !next || !isAnchor(places, at.row, at.column + at.colSpan) || next.rowSpan !== at.rowSpan; }
    case "mergeDown": { const next = at && places[at.row + at.rowSpan]?.[at.column]; return !at || !next || !isAnchor(places, at.row + at.rowSpan, at.column) || next.colSpan !== at.colSpan; }
    case "split": return !at || (at.rowSpan < 2 && at.colSpan < 2);
    default: return false;
  }
}

/**
 * One change to a table, made from the cell at `row`, `column`. A table keeps at least one row and one column, and every row its
 * length. A merged cell grows with a row or column put inside it, shrinks when one is taken out, and hands its words to the next
 * cell when its own row or column goes.
 */
export function editTable(table: EditorTable, action: EditorTableAction, row: number, column: number): EditorTable {
  const { rows } = table, width = rows[0]?.length ?? 0;
  if (tableActionBlocked(table, action, row, column)) return table;
  const places = tableLayout(table);
  const set = (next: EditorTableCell[][], widths: number[] | undefined = table.widths): EditorTable => {
    if (next === rows) return table;
    const { widths: _widths, ...rest } = table;
    return widths?.length ? { ...rest, rows: next, widths } : { ...rest, rows: next };
  };
  /** Rewrites the spans of the merged cells an insert or a removal at `at` touches. `axis` says which span. */
  const respan = (grid: EditorTableCell[][], axis: "row" | "column", at: number, by: 1 | -1): EditorTableCell[][] => {
    const changed = new Map<EditorTableCell, EditorTableCell>();
    for (const cells of places) for (const place of cells) {
      const from = axis === "row" ? place.row : place.column, span = axis === "row" ? place.rowSpan : place.colSpan;
      const inside = at > from && at < from + span;
      const own = rows[place.row]![place.column]!;
      if (inside && !changed.has(own)) changed.set(own, axis === "row" ? spanned(own, place.rowSpan + by, place.colSpan) : spanned(own, place.rowSpan, place.colSpan + by));
    }
    return changed.size ? grid.map((cells) => cells.map((item) => changed.get(item) ?? item)) : grid;
  };
  switch (action) {
    case "rowAbove": case "rowBelow": {
      // Below a merged cell means below all of it.
      const at = action === "rowAbove" ? row : (places[row]?.[column] ? places[row]![column]!.row + places[row]![column]!.rowSpan : row + 1);
      const grown = respan(rows, "row", at, 1);
      return set([...grown.slice(0, at), Array.from({ length: width }, () => cell()), ...grown.slice(at)]);
    }
    case "columnBefore": case "columnAfter": {
      const at = action === "columnBefore" ? column : (places[row]?.[column] ? places[row]![column]!.column + places[row]![column]!.colSpan : column + 1);
      const grown = respan(rows, "column", at, 1);
      const widths = table.widths?.length ? [...table.widths.slice(0, at), table.widths[Math.min(at, table.widths.length - 1)]!, ...table.widths.slice(at)] : undefined;
      return set(grown.map((cells) => [...cells.slice(0, at), cell(), ...cells.slice(at)]), widths);
    }
    case "removeRow": {
      let next = respan(rows, "row", row, -1);
      // A merged cell that starts in this row goes on in the row below.
      next = next.map((cells, r) => (r !== row + 1 ? cells : cells.map((item, c) => {
        const place = places[row]![c]!;
        return place.row === row && place.column === c && place.rowSpan > 1 ? { ...spanned(rows[row]![c]!, place.rowSpan - 1, place.colSpan), id: item.id } : item;
      })));
      return set(next.filter((_, r) => r !== row));
    }
    case "removeColumn": {
      let next = respan(rows, "column", column, -1);
      next = next.map((cells, r) => cells.map((item, c) => {
        const place = places[r]![column]!;
        return c === column + 1 && place.row === r && place.column === column && place.colSpan > 1 ? { ...spanned(rows[r]![column]!, place.rowSpan, place.colSpan - 1), id: item.id } : item;
      }));
      return set(next.map((cells) => cells.filter((_, c) => c !== column)), table.widths?.filter((_, c) => c !== column));
    }
    case "rowUp": return set(moved(rows, row, row - 1));
    case "rowDown": return set(moved(rows, row, row + 1));
    case "columnBack": return set(rows.map((cells) => moved(cells, column, column - 1)), table.widths && moved(table.widths, column, column - 1));
    case "columnForward": return set(rows.map((cells) => moved(cells, column, column + 1)), table.widths && moved(table.widths, column, column + 1));
    case "header": return { ...table, header: !table.header };
    case "mergeRight": case "mergeDown": {
      const at = places[row]![column]!;
      const other = action === "mergeRight" ? places[at.row]![at.column + at.colSpan]! : places[at.row + at.rowSpan]![at.column]!;
      const taken = rows[other.row]![other.column]!;
      const whole = spanned(joined(rows[at.row]![at.column]!, taken), action === "mergeDown" ? at.rowSpan + other.rowSpan : at.rowSpan, action === "mergeRight" ? at.colSpan + other.colSpan : at.colSpan);
      return set(rows.map((cells, r) => cells.map((item, c) => (r === at.row && c === at.column ? whole : r === other.row && c === other.column ? { id: item.id, text: "" } : item))));
    }
    case "split": {
      const at = places[row]![column]!;
      return set(rows.map((cells, r) => cells.map((item, c) => (r === at.row && c === at.column ? spanned(item, 1, 1) : item))));
    }
  }
}

/** The cell the Next key goes to, row by row, passing over the cells a merged one covers. Null after the last one. */
export function nextCell(table: EditorTable, row: number, column: number, by: 1 | -1 = 1): EditorTableCell | null {
  const width = table.rows[0]?.length ?? 0, places = tableLayout(table);
  for (let at = row * width + column + by; at >= 0 && at < table.rows.length * width; at += by) {
    const r = Math.floor(at / width), c = at % width;
    if (isAnchor(places, r, c)) return table.rows[r]![c] ?? null;
  }
  return null;
}

/* ── Reading ─────────────────────────────────────────────────────────── */

export function toPlainText(value: EditorValue): string {
  const lines: string[] = [];
  for (const block of value.blocks) {
    if (block.type === "table") lines.push(...(block.table?.rows ?? []).map((row) => row.map((item) => item.text).join("\t")));
    else if (block.type === "image") { if (block.caption) lines.push(block.caption); }
    else if (block.items) lines.push(...block.items.flatMap((item) => [item.title?.text, item.body?.text]).filter((words): words is string => Boolean(words)));
    else if (block.type === "math" || block.type === "file") { if (block.text) lines.push(block.text); }
    else if (isTextBlock(block)) lines.push(block.text);
  }
  return lines.join("\n");
}

export interface EditorMetrics { text: string; characterCount: number; wordCount: number; isEmpty: boolean }
export function editorMetrics(value: EditorValue): EditorMetrics {
  const text = toPlainText(value);
  return {
    text,
    characterCount: [...text.replace(/[\n\t]/g, "")].length,
    wordCount: text.trim() ? text.trim().split(/\s+/).length : 0,
    isEmpty: !text.trim() && value.blocks.every(isTextBlock),
  };
}

/** Marks the blocks that hold no text of their own keep nothing from this. Used after a paste. */
export const stripMarks = <T extends EditorText>(unit: T): T => withMarks(unit, []);
