/* What typing turns into: inline Markdown, links, and the word after `@` or `#`. */
import { addMark, changeText, hasMark, markAt } from "@virtari-packages/native-editor-document";
import type { EditorSelection, EditorText, EditorToggleMark } from "@virtari-packages/native-editor-document";

const PAIRS: Array<[string, EditorToggleMark]> = [["**", "bold"], ["__", "bold"], ["~~", "strike"], ["`", "code"], ["*", "italic"], ["_", "italic"]];

/**
 * `**bold**`, `_italic_`, `` `code` `` and `~~strike~~`: when the text before
 * the caret has just closed a pair, the markers go and the mark comes.
 */
export function inlineShortcut<T extends EditorText>(unit: T, caret: number, allowed?: readonly string[]): { unit: T; caret: number } | null {
  const before = unit.text.slice(0, caret);
  for (const [pair, type] of PAIRS) {
    if (!before.endsWith(pair) || (allowed && !allowed.includes(type))) continue;
    const close = before.length - pair.length;
    const open = before.lastIndexOf(pair, close - 1);
    if (open < 0) continue;
    const inner = before.slice(open + pair.length, close), sign = pair[0]!;
    if (!inner || /^\s|\s$/.test(inner) || (type !== "code" && inner.includes(sign)) || before[open - 1] === sign) continue;
    if (sign === "_" && /\w/.test(before[open - 1] ?? "")) continue;
    if (type !== "code" && hasMark(unit, "code", { start: open, end: close })) continue;
    let next = changeText(unit, unit.text.slice(0, close) + unit.text.slice(caret));
    next = changeText(next, next.text.slice(0, open) + next.text.slice(open + pair.length));
    return { unit: addMark(next, { type, start: open, end: open + inner.length }), caret: open + inner.length };
  }
  return null;
}

const URL = /(?:https?:\/\/|www\.)[^\s<>"]+$/i;
const MAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/;
export const isUrl = (text: string) => /^(?:https?:\/\/|www\.)[^\s<>"]+$/i.test(text.trim());
const hrefOf = (word: string) => (/^www\./i.test(word) ? `https://${word}` : word);

/** Links the address that ends at `end`, if there is one that is not linked or code yet. */
export function autoLink<T extends EditorText>(unit: T, end: number): T {
  const before = unit.text.slice(0, end).replace(/[.,;:!?)\]]+$/, "");
  const web = URL.exec(before)?.[0], mail = web ? undefined : MAIL.exec(before)?.[0];
  const word = web ?? mail;
  if (!word) return unit;
  const range = { start: before.length - word.length, end: before.length };
  if (unit.marks?.some((mark) => (mark.type === "link" || mark.type === "code") && mark.start < range.end && mark.end > range.start)) return unit;
  return addMark(unit, { type: "link", ...range, href: web ? hrefOf(web) : `mailto:${mail}` });
}

export interface MentionQuery extends EditorSelection { trigger: string; query: string }

/** The word being typed after a trigger character, when the caret is at its end. */
export function mentionQuery(unit: EditorText, caret: number, triggers: readonly string[]): MentionQuery | null {
  const before = unit.text.slice(0, caret);
  for (let i = before.length - 1; i >= 0 && before.length - i <= 40; i--) {
    const char = before[i]!;
    if (/\s/.test(char)) return null;
    if (!triggers.includes(char)) continue;
    if (i > 0 && !/[\s(]/.test(before[i - 1]!)) continue;
    if (markAt(unit, "mention", { start: i, end: caret }) || hasMark(unit, "code", { start: i, end: Math.max(caret, i + 1) })) return null;
    return { trigger: char, query: before.slice(i + 1), start: i, end: caret };
  }
  return null;
}

/** Replaces the typed query with the chosen name, stored as one mention, and a space after it. */
export function insertMention<T extends EditorText>(unit: T, range: EditorSelection, item: { id: string; label: string }, trigger: string): { unit: T; caret: number } {
  const name = `${trigger}${item.label}`;
  const spaced = unit.text[range.end] === " " ? "" : " ";
  const next = changeText(unit, unit.text.slice(0, range.start) + name + spaced + unit.text.slice(range.end));
  return { unit: addMark(next, { type: "mention", start: range.start, end: range.start + name.length, id: item.id, trigger }), caret: range.start + name.length + 1 };
}
