/* The document and every change to it, as plain functions. Nothing here knows about React. */

export type EditorMarkType = "bold" | "italic" | "strike" | "code" | "link";
export interface EditorMark {
  type: EditorMarkType;
  /** Offsets into the block's text. `end` is exclusive. */
  start: number;
  end: number;
  /** Only on a link. */
  href?: string;
}

export type EditorBlockType = "paragraph" | "h1" | "h2" | "h3" | "bullet" | "number" | "check" | "quote" | "code" | "divider" | "image";

export interface EditorBlock {
  id: string;
  type: EditorBlockType;
  /** Plain text. On an image it is the description read by screen readers. */
  text: string;
  marks?: EditorMark[];
  /** `check` only. */
  checked?: boolean;
  /** `code` only. */
  language?: string;
  /** `image` only. */
  src?: string;
  /** `image` only: width divided by height, so the page does not jump when it loads. */
  aspectRatio?: number;
}

export interface EditorValue {
  version: 1;
  blocks: EditorBlock[];
}

export interface EditorSelection { start: number; end: number }

export const TEXT_BLOCKS: readonly EditorBlockType[] = ["paragraph", "h1", "h2", "h3", "bullet", "number", "check", "quote", "code"];
export const isTextBlock = (block: EditorBlock) => block.type !== "divider" && block.type !== "image";
const takesMarks = (block: EditorBlock) => isTextBlock(block) && block.type !== "code";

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

/* ── Marks ───────────────────────────────────────────────────────────── */

/** Sorted, merged where two of a kind touch, empty ones dropped. */
export function normalizeMarks(marks: EditorMark[], length = Infinity): EditorMark[] {
  const sorted = marks
    .map((mark) => ({ ...mark, start: Math.max(0, mark.start), end: Math.min(length, mark.end) }))
    .filter((mark) => mark.end > mark.start)
    .sort((a, b) => a.type.localeCompare(b.type) || a.start - b.start);
  const merged: EditorMark[] = [];
  for (const mark of sorted) {
    const last = merged[merged.length - 1];
    if (last && last.type === mark.type && last.href === mark.href && mark.start <= last.end) last.end = Math.max(last.end, mark.end);
    else merged.push(mark);
  }
  return merged.sort((a, b) => a.start - b.start || a.end - b.end || a.type.localeCompare(b.type));
}

const withMarks = (block: EditorBlock, marks: EditorMark[]): EditorBlock => {
  const clean = normalizeMarks(marks, block.text.length);
  const { marks: _old, ...rest } = block;
  return clean.length ? { ...rest, marks: clean } : rest;
};

/** True when every character of the range carries the mark. A caret counts the character before it. */
export function hasMark(block: EditorBlock, type: EditorMarkType, { start, end }: EditorSelection): boolean {
  const marks = (block.marks ?? []).filter((mark) => mark.type === type);
  if (start === end) return marks.some((mark) => mark.start < start && mark.end >= start);
  let covered = start;
  for (const mark of marks) {
    if (mark.start > covered) break;
    covered = Math.max(covered, mark.end);
  }
  return covered >= end;
}

export function addMark(block: EditorBlock, mark: EditorMark): EditorBlock {
  if (!takesMarks(block)) return block;
  // A range has one link at most.
  const base = mark.type === "link" ? removeMark(block, "link", mark).marks ?? [] : block.marks ?? [];
  return withMarks(block, [...base, mark]);
}

export function removeMark(block: EditorBlock, type: EditorMarkType, { start, end }: EditorSelection): EditorBlock {
  const kept: EditorMark[] = [];
  for (const mark of block.marks ?? []) {
    if (mark.type !== type || mark.end <= start || mark.start >= end) { kept.push(mark); continue; }
    if (mark.start < start) kept.push({ ...mark, end: start });
    if (mark.end > end) kept.push({ ...mark, start: end });
  }
  return withMarks(block, kept);
}

export function toggleMark(block: EditorBlock, type: Exclude<EditorMarkType, "link">, range: EditorSelection): EditorBlock {
  if (range.start === range.end) return block;
  return hasMark(block, type, range) ? removeMark(block, type, range) : addMark(block, { type, ...range });
}

/** The link under a caret or range, if any. */
export function linkAt(block: EditorBlock, { start, end }: EditorSelection): EditorMark | undefined {
  return (block.marks ?? []).find((mark) => mark.type === "link" && mark.start <= start && mark.end >= end && (start !== end || mark.start < start || mark.end > start));
}

/* ── Text changes ────────────────────────────────────────────────────── */

export interface TextChange { at: number; removed: number; inserted: string }

/** What was typed, found from the text before and after. */
export function diffText(before: string, after: string): TextChange {
  let head = 0;
  const limit = Math.min(before.length, after.length);
  while (head < limit && before[head] === after[head]) head++;
  let tail = 0;
  while (tail < limit - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
  return { at: head, removed: before.length - head - tail, inserted: after.slice(head, after.length - tail) };
}

/**
 * Applies typing to a block and moves its marks along. Text typed at the end
 * of a mark joins it; text typed at its start does not, except at the start of
 * the block. `typing` forces marks on or off for the inserted text.
 */
export function changeText(block: EditorBlock, text: string, typing?: Partial<Record<EditorMarkType, boolean>>): EditorBlock {
  const { at, removed, inserted } = diffText(block.text, text);
  const until = at + removed, grown = inserted.length - removed;
  const next: EditorMark[] = [];
  for (const mark of block.marks ?? []) {
    const start = mark.start < at || (mark.start === at && (at === 0 || removed > 0)) ? Math.min(mark.start, at) : mark.start >= until ? mark.start + grown : at + inserted.length;
    const end = mark.end < at ? mark.end : mark.end >= until ? mark.end + grown : at;
    next.push({ ...mark, start, end });
  }
  let result = withMarks({ ...block, text }, takesMarks(block) ? next : []);
  if (typing && inserted.length && takesMarks(block)) {
    const range = { start: at, end: at + inserted.length };
    for (const [type, on] of Object.entries(typing) as Array<[EditorMarkType, boolean]>) {
      if (type === "link") continue;
      result = on ? addMark(result, { type, ...range }) : removeMark(result, type, range);
    }
  }
  return result;
}

const slice = (block: EditorBlock, from: number, to: number): Pick<EditorBlock, "text" | "marks"> => {
  const marks = normalizeMarks((block.marks ?? []).map((mark) => ({ ...mark, start: mark.start - from, end: Math.min(mark.end, to) - from })), to - from);
  return marks.length ? { text: block.text.slice(from, to), marks } : { text: block.text.slice(from, to) };
};

/** The type a new block takes when Enter is pressed in this one. */
const continues = (type: EditorBlockType): EditorBlockType => (type === "bullet" || type === "number" || type === "check" ? type : "paragraph");

/**
 * Enter at `at`. An empty list item or quote turns into a paragraph instead of
 * splitting. Returns the blocks that replace the one given and the block that
 * takes the caret.
 */
export function splitBlock(block: EditorBlock, at: number): { blocks: EditorBlock[]; focus: string } {
  if (!block.text && block.type !== "paragraph") {
    const plain: EditorBlock = { id: block.id, type: "paragraph", text: "" };
    return { blocks: [plain], focus: plain.id };
  }
  const { marks: _marks, ...rest } = block;
  const head: EditorBlock = { ...rest, ...slice(block, 0, at) };
  const tail = createBlock(at === 0 && block.text ? block.type : continues(block.type), slice(block, at, block.text.length));
  // Enter at the very start pushes the block down and leaves an empty one of its kind above.
  return { blocks: [head, tail], focus: tail.id };
}

/** Joins `block` onto the end of `previous`. The caret belongs at the old end of `previous`. */
export function mergeBlocks(previous: EditorBlock, block: EditorBlock): EditorBlock {
  const offset = previous.text.length;
  const moved = takesMarks(previous) ? (block.marks ?? []).map((mark) => ({ ...mark, start: mark.start + offset, end: mark.end + offset })) : [];
  return withMarks({ ...previous, text: previous.text + block.text }, [...(previous.marks ?? []), ...moved]);
}

/** Changes what a block is and drops what the new type cannot hold. */
export function setBlockType(block: EditorBlock, type: EditorBlockType): EditorBlock {
  const next: EditorBlock = { id: block.id, type, text: type === "divider" ? "" : block.text };
  if (block.marks && type !== "code" && type !== "divider" && type !== "image") next.marks = block.marks;
  if (type === "check") next.checked = block.checked ?? false;
  if (type === "code" && block.language) next.language = block.language;
  return next;
}

const SHORTCUTS: Array<[RegExp, EditorBlockType]> = [
  [/^# $/, "h1"], [/^## $/, "h2"], [/^### $/, "h3"], [/^[-*+] $/, "bullet"], [/^1[.)] $/, "number"],
  [/^\[ ?\] $/, "check"], [/^> $/, "quote"], [/^```$/, "code"], [/^---$/, "divider"],
];
/** The block type a paragraph turns into when its text has just become a Markdown prefix. */
export function shortcutFor(text: string): EditorBlockType | null {
  return SHORTCUTS.find(([pattern]) => pattern.test(text))?.[1] ?? null;
}

/* ── Reading ─────────────────────────────────────────────────────────── */

export interface EditorSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  strike?: boolean;
  code?: boolean;
  href?: string;
}

/** The text cut wherever a mark starts or ends, each piece with the marks it carries. */
export function segmentsOf(block: Pick<EditorBlock, "text" | "marks">): EditorSegment[] {
  const { text, marks = [] } = block;
  if (!marks.length) return text ? [{ text }] : [];
  const cuts = [...new Set([0, text.length, ...marks.flatMap((mark) => [mark.start, mark.end])])].filter((cut) => cut >= 0 && cut <= text.length).sort((a, b) => a - b);
  const segments: EditorSegment[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const from = cuts[i]!, to = cuts[i + 1]!;
    const segment: EditorSegment = { text: text.slice(from, to) };
    for (const mark of marks) {
      if (mark.start > from || mark.end < to) continue;
      if (mark.type === "link") segment.href = mark.href ?? "";
      else segment[mark.type] = true;
    }
    segments.push(segment);
  }
  return segments;
}

export function toPlainText(value: EditorValue): string {
  return value.blocks.filter(isTextBlock).map((block) => block.text).join("\n");
}

export interface EditorMetrics { text: string; characterCount: number; wordCount: number; isEmpty: boolean }
export function editorMetrics(value: EditorValue): EditorMetrics {
  const text = toPlainText(value);
  return {
    text,
    characterCount: [...text.replace(/\n/g, "")].length,
    wordCount: text.trim() ? text.trim().split(/\s+/).length : 0,
    isEmpty: !text.trim() && value.blocks.every(isTextBlock),
  };
}

/** The number shown beside a numbered item: its place in the run of numbered items it is in. */
export function ordinalOf(blocks: EditorBlock[], index: number): number {
  let n = 1;
  for (let i = index - 1; i >= 0 && blocks[i]!.type === "number"; i--) n++;
  return n;
}

export function moveBlock(value: EditorValue, from: number, to: number): EditorValue {
  if (from === to || from < 0 || to < 0 || from >= value.blocks.length || to >= value.blocks.length) return value;
  const blocks = [...value.blocks];
  const [block] = blocks.splice(from, 1);
  blocks.splice(to, 0, block!);
  return { ...value, blocks };
}
