/* Marks: ranges over a text, and how typing moves them. */
import type { EditorDecoration, EditorMark, EditorMarkType, EditorSegment, EditorSelection, EditorText, EditorToggleMark, EditorTyping } from "./types";

/** Equal in all but their range, whatever fields a later release adds. */
function same(a: EditorMark, b: EditorMark): boolean {
  const one = a as unknown as Record<string, unknown>, two = b as unknown as Record<string, unknown>;
  for (const key of new Set([...Object.keys(one), ...Object.keys(two)])) {
    if (key === "start" || key === "end" || one[key] === two[key]) continue;
    if (typeof one[key] !== "object" || JSON.stringify(one[key]) !== JSON.stringify(two[key])) return false;
  }
  return true;
}
/** A range holds one of these at most, so a new one replaces what it covers. */
const SINGLE: readonly EditorMarkType[] = ["link", "color", "highlight", "mention", "font", "size", "case", "math"];
/** Typing at the end of these does not extend them. */
const CLOSED: readonly EditorMarkType[] = ["mention", "comment", "math"];
/** Each of these is one thing: two that touch stay two. */
const UNITS: readonly EditorMarkType[] = ["mention", "math"];

/** Sorted, merged where two of a kind touch, empty ones dropped. */
export function normalizeMarks(marks: EditorMark[], length = Infinity): EditorMark[] {
  const sorted = marks
    .map((mark) => ({ ...mark, start: Math.max(0, mark.start), end: Math.min(length, mark.end) }))
    .filter((mark) => mark.end > mark.start)
    .sort((a, b) => a.type.localeCompare(b.type) || a.start - b.start);
  const merged: EditorMark[] = [];
  for (const mark of sorted) {
    const last = merged[merged.length - 1];
    if (last && same(last, mark) && !UNITS.includes(mark.type) && mark.start <= last.end) last.end = Math.max(last.end, mark.end);
    else merged.push(mark);
  }
  return merged.sort((a, b) => a.start - b.start || a.end - b.end || a.type.localeCompare(b.type));
}

const MARKED: readonly string[] = ["paragraph", "h1", "h2", "h3", "h4", "h5", "h6", "bullet", "number", "check", "quote", "callout", "toggle"];
/** Whether a block's type holds marks. A cell has no type and always takes them. */
const takesMarks = (unit: EditorText) => {
  const type = (unit as { type?: string }).type;
  return type === undefined || MARKED.includes(type);
};

export function withMarks<T extends EditorText>(unit: T, marks: EditorMark[]): T {
  const clean = normalizeMarks(marks, unit.text.length);
  const { marks: _old, ...rest } = unit;
  return (clean.length ? { ...rest, marks: clean } : rest) as T;
}

/** True when every character of the range carries the mark. A caret counts the character before it. */
export function hasMark(unit: EditorText, type: EditorMarkType, { start, end }: EditorSelection): boolean {
  const marks = (unit.marks ?? []).filter((mark) => mark.type === type);
  if (start === end) return marks.some((mark) => mark.start < start && mark.end >= start);
  let covered = start;
  for (const mark of marks) {
    if (mark.start > covered) break;
    covered = Math.max(covered, mark.end);
  }
  return covered >= end;
}

export function removeMark<T extends EditorText>(unit: T, type: EditorMarkType, { start, end }: EditorSelection, id?: string): T {
  const kept: EditorMark[] = [];
  for (const mark of unit.marks ?? []) {
    if (mark.type !== type || mark.end <= start || mark.start >= end || (id !== undefined && mark.id !== id)) { kept.push(mark); continue; }
    if (mark.start < start) kept.push({ ...mark, end: start });
    if (mark.end > end) kept.push({ ...mark, start: end });
  }
  return withMarks(unit, kept);
}

export function addMark<T extends EditorText>(unit: T, mark: EditorMark): T {
  if (!takesMarks(unit)) return unit;
  const base = SINGLE.includes(mark.type) ? removeMark(unit, mark.type, mark).marks ?? [] : unit.marks ?? [];
  return withMarks(unit, [...base, mark]);
}

export function toggleMark<T extends EditorText>(unit: T, type: EditorToggleMark, range: EditorSelection): T {
  if (range.start === range.end) return unit;
  return hasMark(unit, type, range) ? removeMark(unit, type, range) : addMark(unit, { type, ...range });
}

/** The mark of a kind under a caret or around a range, if any. */
export function markAt(unit: EditorText, type: EditorMarkType, { start, end }: EditorSelection): EditorMark | undefined {
  return (unit.marks ?? []).find((mark) => mark.type === type && mark.start <= start && mark.end >= end && (start !== end || mark.start < start || mark.end > start));
}
/** The link under a caret or range, if any. */
export const linkAt = (unit: EditorText, range: EditorSelection) => markAt(unit, "link", range);

/** Removes every mark from a range, or from all of the text. Comments stay: they are not formatting. */
export function clearMarks<T extends EditorText>(unit: T, range: EditorSelection = { start: 0, end: unit.text.length }): T {
  let next = unit;
  for (const type of ["bold", "italic", "underline", "strike", "code", "sub", "sup", "link", "color", "highlight", "font", "size", "case"] as const) next = removeMark(next, type, range);
  return next;
}

/* ── Text changes ────────────────────────────────────────────────────── */

export interface TextChange { at: number; removed: number; inserted: string }

/** What was typed, found from the text before and after. `caret` is where the caret is now, which settles a repeated character: "aa" to "aaa" fits at any place. */
export function diffText(before: string, after: string, caret?: number): TextChange {
  const grown = after.length - before.length;
  if (caret !== undefined && grown > 0 && caret >= grown && after.slice(0, caret - grown) + after.slice(caret) === before) {
    return { at: caret - grown, removed: 0, inserted: after.slice(caret - grown, caret) };
  }
  if (caret !== undefined && grown < 0 && caret <= after.length && before.slice(0, caret) + before.slice(caret - grown) === after) {
    return { at: caret, removed: -grown, inserted: "" };
  }
  let head = 0;
  const limit = Math.min(before.length, after.length);
  while (head < limit && before[head] === after[head]) head++;
  let tail = 0;
  while (tail < limit - head && before[before.length - 1 - tail] === after[after.length - 1 - tail]) tail++;
  return { at: head, removed: before.length - head - tail, inserted: after.slice(head, after.length - tail) };
}

/**
 * Applies typing to a text and moves its marks along. Text typed at the end
 * of a mark joins it; text typed at its start does not, except at the start of
 * the text. A mention that is typed into stops being one. `typing` forces
 * marks on or off for the inserted text.
 */
export function changeText<T extends EditorText>(unit: T, text: string, typing?: EditorTyping, caret?: number): T {
  const { at, removed, inserted } = diffText(unit.text, text, caret);
  const until = at + removed, grown = inserted.length - removed;
  const next: EditorMark[] = [];
  for (const mark of unit.marks ?? []) {
    const closed = CLOSED.includes(mark.type);
    if (mark.type === "mention" && ((at > mark.start && at < mark.end) || (until > mark.start && at < mark.end && removed > 0))) continue;
    const start = mark.start < at || (mark.start === at && (at === 0 || removed > 0) && !closed) ? Math.min(mark.start, at) : mark.start >= until ? mark.start + grown : at + inserted.length;
    const end = mark.end < at || (closed && mark.end === at) ? mark.end : mark.end >= until ? mark.end + grown : at;
    next.push({ ...mark, start, end });
  }
  let result = withMarks({ ...unit, text }, takesMarks(unit) ? next : []);
  if (typing && inserted.length && takesMarks(unit)) {
    const range = { start: at, end: at + inserted.length };
    for (const [type, on] of Object.entries(typing) as Array<[keyof EditorTyping, boolean | string | null]>) {
      if (type === "color" || type === "highlight") result = on ? addMark(result, { type, ...range, color: on as string }) : removeMark(result, type, range);
      else result = on ? addMark(result, { type, ...range }) : removeMark(result, type, range);
    }
  }
  return result;
}

/**
 * A mention is deleted as one piece. When `text` removes part of one, this
 * returns the text with all of it removed and where the caret belongs;
 * otherwise null.
 */
export function deleteWholeMentions(unit: EditorText, text: string, caret?: number): { text: string; caret: number } | null {
  const { at, removed, inserted } = diffText(unit.text, text, caret);
  if (!removed) return null;
  let from = at, to = at + removed;
  for (const mark of unit.marks ?? []) {
    if (mark.type !== "mention" || mark.end <= at || mark.start >= at + removed) continue;
    from = Math.min(from, mark.start);
    to = Math.max(to, mark.end);
  }
  if (from === at && to === at + removed) return null;
  return { text: unit.text.slice(0, from) + inserted + unit.text.slice(to), caret: from + inserted.length };
}

/** A piece of a text with the marks that fall in it, moved to start at 0. */
export function sliceText(unit: EditorText, from: number, to: number): EditorText {
  const marks = normalizeMarks((unit.marks ?? []).filter((mark) => mark.end > from && mark.start < to).map((mark) => ({ ...mark, start: Math.max(mark.start, from) - from, end: Math.min(mark.end, to) - from })), to - from);
  return marks.length ? { text: unit.text.slice(from, to), marks } : { text: unit.text.slice(from, to) };
}

/** Two texts end to end. */
export function joinText(a: EditorText, b: EditorText): EditorText {
  const offset = a.text.length;
  const marks = normalizeMarks([...(a.marks ?? []), ...(b.marks ?? []).map((mark) => ({ ...mark, start: mark.start + offset, end: mark.end + offset }))]);
  return marks.length ? { text: a.text + b.text, marks } : { text: a.text + b.text };
}

/** The text cut wherever a mark or decoration starts or ends, each piece with what it carries. */
export function segmentsOf(unit: EditorText, decorations?: EditorDecoration[]): EditorSegment[] {
  const { text, marks = [] } = unit;
  if (!marks.length && !decorations?.length) return text ? [{ text }] : [];
  const edges = [...marks, ...(decorations ?? [])].flatMap((range) => [range.start, range.end]);
  const cuts = [...new Set([0, text.length, ...edges])].filter((cut) => cut >= 0 && cut <= text.length).sort((a, b) => a - b);
  const segments: EditorSegment[] = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const from = cuts[i]!, to = cuts[i + 1]!;
    const segment: EditorSegment = { text: text.slice(from, to) };
    for (const mark of marks) {
      if (mark.start > from || mark.end < to) continue;
      if (mark.type === "link") segment.href = mark.href ?? "";
      else if (mark.type === "color" || mark.type === "highlight") segment[mark.type] = mark.color;
      else if (mark.type === "mention" || mark.type === "comment") segment[mark.type] = mark.id ?? "";
      else if (mark.type === "font" || mark.type === "size" || mark.type === "case" || mark.type === "math") segment[mark.type] = mark.value ?? "";
      else segment[mark.type] = true;
    }
    for (const decoration of decorations ?? []) {
      if (decoration.start <= from && decoration.end >= to && segment.found !== "active") segment.found = decoration.found;
    }
    segments.push(segment);
  }
  return segments;
}
