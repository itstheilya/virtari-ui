/* One door for a stored document, whichever editor wrote it. */
import type { EditorBlock, EditorValue } from "@virtari-packages/native-editor-document";
import { fromLexical, toLexical, type LexicalOptions } from "./lexical";
import { createBlockId, fromHTML, fromMarkdown, toHTML, toMarkdown, toPlainText } from "./native";
import { emptyValue, idMaker, isRecord, parseJson, scrub, tidyBlock, type Json } from "./shared";
import { fromYoopta, toYoopta } from "./yoopta";

export type DocumentFormat = "native" | "lexical" | "yoopta" | "html" | "markdown" | "text";
export interface OpenedDocument { value: EditorValue; format: DocumentFormat }

const isYooptaBlock = (node: unknown) => isRecord(node) && typeof node.type === "string" && Array.isArray(node.value);
const MARKDOWN_LINE = /^ {0,3}(#{1,6}\s+\S|[-*+]\s+\S|\d{1,9}[.)]\s+\S|>\s?\S|```|~~~|!\[[^\]]*\]\(|\|.*\|\s*$|([-*_])(\s*\2){2,}\s*$)/;
// The end of the tag is not asked for: one attribute may be longer than the part looked at.
const TAG = /<\/?[a-z][a-z0-9-]*(\s|\/?>)/i;
const MARKDOWN_INLINE = /\*\*\S[^*]*\*\*|~~\S[^~]*~~|\[[^\]]+\]\([^)\s]+\)|`[^`\n]+`/;

/** JSON a string holds, when it holds an object. A document stored twice as text is read through. */
function jsonOf(stored: unknown): unknown {
  if (typeof stored !== "string") return stored;
  const parsed = parseJson(stored);
  return typeof parsed === "string" ? parseJson(parsed) : parsed;
}

/**
 * Which format a stored document is in, from its shape alone: the native
 * editor's JSON, Lexical or Yoopta JSON, or text that is HTML, Markdown or
 * plain. Markdown may hold HTML, so text with Markdown lines is Markdown.
 * Never throws; what is not a document is `text`.
 */
export function detectFormat(stored: unknown): DocumentFormat {
  try {
    const value = jsonOf(stored);
    if (isRecord(value)) {
      if (Array.isArray(value.blocks)) return "native";
      if ((isRecord(value.root) && Array.isArray(value.root.children)) || (value.type === "root" && Array.isArray(value.children))) return "lexical";
      if (Object.values(value).every(isYooptaBlock)) return "yoopta";
    }
    if (typeof stored !== "string") return "text";
    // Only the start is looked at: enough to tell, and a huge text costs no more than a small one.
    const head = stored.slice(0, 20000);
    if (head.split("\n").some((line) => !/^\s*</.test(line) && MARKDOWN_LINE.test(line))) return "markdown";
    if (TAG.test(head)) return "html";
    return MARKDOWN_INLINE.test(head) ? "markdown" : "text";
  } catch {
    return "text";
  }
}

/** The native editor's own JSON, made safe to hand to the editor: every block has an id, a type and text, marks fit their text, and no address can run code. */
function fromNative(stored: unknown): EditorValue {
  const state = scrub(jsonOf(stored));
  if (!isRecord(state) || !Array.isArray(state.blocks)) return emptyValue();
  const id = idMaker();
  const blocks: EditorBlock[] = [];
  for (const item of state.blocks as unknown[]) {
    const block = tidyBlock(item);
    // Through JSON, so nothing but data is handed on.
    if (block) blocks.push(JSON.parse(JSON.stringify({ ...block, id: id((item as Json).id) })) as EditorBlock);
  }
  return blocks.length ? { version: 1, blocks } : emptyValue();
}

const fromText = (text: string): EditorValue => {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  return { version: 1, blocks: lines.map((line) => ({ id: createBlockId(), type: "paragraph" as const, text: line })) };
};

/**
 * Opens a stored document, whichever editor wrote it, and says which format
 * it was. Save it with `saveDocument(value, format)` to store it as it came.
 * Never throws: what cannot be read opens as an empty document.
 */
export function openDocument(stored: unknown): OpenedDocument {
  const format = detectFormat(stored);
  try {
    const text = typeof stored === "string" ? stored : "";
    switch (format) {
      case "native": return { format, value: fromNative(stored) };
      case "lexical": return { format, value: fromLexical(stored) };
      case "yoopta": return { format, value: fromYoopta(stored) };
      case "html": return { format, value: fromHTML(text) };
      case "markdown": return { format, value: fromMarkdown(text) };
      default: return { format, value: text ? fromText(text) : emptyValue() };
    }
  } catch {
    return { format, value: emptyValue() };
  }
}

export type SaveOptions = LexicalOptions;

/**
 * The document in a format, ready to store: an object for `native`, `lexical`
 * and `yoopta`, text for `html`, `markdown` and `text`. Saved in the format
 * it was opened from, a web document keeps everything it had.
 */
export function saveDocument(value: EditorValue, format: "html" | "markdown" | "text", options?: SaveOptions): string;
export function saveDocument(value: EditorValue, format: "native", options?: SaveOptions): EditorValue;
export function saveDocument(value: EditorValue, format: "lexical" | "yoopta", options?: SaveOptions): Record<string, unknown>;
export function saveDocument(value: EditorValue, format: DocumentFormat, options?: SaveOptions): string | EditorValue | Record<string, unknown>;
export function saveDocument(value: EditorValue, format: DocumentFormat, options: SaveOptions = {}): string | EditorValue | Record<string, unknown> {
  if (format === "lexical") return toLexical(value, options);
  if (format === "yoopta") return toYoopta(value);
  if (format !== "html" && format !== "markdown" && format !== "text") return value;
  // The text writers trust their input; a value from outside may not be a document.
  const blocks = (isRecord(value) && Array.isArray(value.blocks) ? value.blocks : []).map(tidyBlock).filter((block): block is EditorBlock => block !== null);
  const whole: EditorValue = blocks.length ? { version: 1, blocks } : emptyValue();
  try {
    return format === "html" ? toHTML(whole) : format === "markdown" ? toMarkdown(whole) : toPlainText(whole);
  } catch {
    return blocks.map((block) => block.text).join("\n");
  }
}
