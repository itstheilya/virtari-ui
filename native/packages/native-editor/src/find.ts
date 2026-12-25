/* Find and replace over every text of a document: blocks, table cells, and the titles and texts of tabs, steps and slides. */
import { cellKey, changeText, isTextBlock, itemKey, type EditorBlock, type EditorItem, type EditorSelection, type EditorText, type EditorValue } from "@virtari-packages/native-editor-document";

export interface EditorMatch extends EditorSelection {
  /** The block, `block/cell` for a table cell, or `block/item:title` and `block/item:body` for an item. */
  key: string;
  block: string;
}

export interface EditorFindOptions { caseSensitive?: boolean; wholeWord?: boolean }

const PARTS = ["title", "body"] as const;
const WORD = /[\p{L}\p{N}_]/u;

function matchesIn(text: string, query: string, { caseSensitive, wholeWord }: EditorFindOptions): EditorSelection[] {
  const hay = caseSensitive ? text : text.toLowerCase(), needle = caseSensitive ? query : query.toLowerCase();
  const out: EditorSelection[] = [];
  // Lowercasing changes the length of a few characters. Then the offsets would not fit the text, so compare as written.
  const source = hay.length === text.length ? hay : text;
  for (let at = source.indexOf(needle); at >= 0; at = source.indexOf(needle, at + needle.length)) {
    const end = at + needle.length;
    if (wholeWord && (WORD.test(text[at - 1] ?? "") || WORD.test(text[end] ?? ""))) continue;
    out.push({ start: at, end });
  }
  return out;
}

/** Every place the query occurs, in reading order. */
export function findMatches(value: EditorValue, query: string, options: EditorFindOptions = {}): EditorMatch[] {
  if (!query) return [];
  const out: EditorMatch[] = [];
  for (const block of value.blocks) {
    if (block.type === "table") {
      for (const row of block.table?.rows ?? []) for (const cell of row) for (const range of matchesIn(cell.text, query, options)) out.push({ key: cellKey(block.id, cell.id), block: block.id, ...range });
    } else if (block.items) {
      for (const item of block.items) for (const part of PARTS) for (const range of matchesIn(item[part]?.text ?? "", query, options)) out.push({ key: itemKey(block.id, item.id, part), block: block.id, ...range });
    } else if (isTextBlock(block)) for (const range of matchesIn(block.text, query, options)) out.push({ key: block.id, block: block.id, ...range });
  }
  return out;
}

const swap = <T extends EditorText>(unit: T, ranges: EditorSelection[], replacement: string): T =>
  [...ranges].sort((a, b) => b.start - a.start).reduce((now, range) => changeText(now, now.text.slice(0, range.start) + replacement + now.text.slice(range.end), undefined, range.start + replacement.length), unit);

/** Replaces the given matches. Marks around them stay in place. Blocks without a match keep their identity. */
export function replaceMatches(value: EditorValue, matches: EditorMatch[], replacement: string): EditorValue {
  if (!matches.length) return value;
  const byKey = new Map<string, EditorMatch[]>();
  for (const match of matches) byKey.set(match.key, [...(byKey.get(match.key) ?? []), match]);
  const touched = new Set(matches.map((match) => match.block));
  return {
    ...value,
    blocks: value.blocks.map((block): EditorBlock => {
      if (!touched.has(block.id)) return block;
      if (block.items) {
        return { ...block, items: block.items.map((item): EditorItem => {
          const title = byKey.get(itemKey(block.id, item.id, "title")), body = byKey.get(itemKey(block.id, item.id, "body"));
          if (!title && !body) return item;
          return { ...item, ...(title && item.title ? { title: swap(item.title, title, replacement) } : null), ...(body && item.body ? { body: swap(item.body, body, replacement) } : null) };
        }) };
      }
      if (block.type !== "table" || !block.table) return swap(block, byKey.get(block.id) ?? [], replacement);
      return { ...block, table: { ...block.table, rows: block.table.rows.map((row) => row.map((cell) => { const own = byKey.get(cellKey(block.id, cell.id)); return own ? swap(cell, own, replacement) : cell; })) } };
    }),
  };
}
