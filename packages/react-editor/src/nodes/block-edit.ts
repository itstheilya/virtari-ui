import {
  $getNodeByKey,
  type LexicalEditor,
  type NodeKey,
} from "lexical";
import { $isEditorBlockNode } from "./EditorBlockNode";
import type { EditorNativeBlock } from "./serialized";

/** The blocks that are filled in through a form. A table of contents fills itself. */
export type EditorFormBlockType =
  | "carousel"
  | "file"
  | "math"
  | "steps"
  | "tabs";

const FORM_BLOCKS: readonly string[] = [
  "carousel",
  "file",
  "math",
  "steps",
  "tabs",
];

export const hasBlockForm = (
  type: string,
): type is EditorFormBlockType => FORM_BLOCKS.includes(type);

/** The blocks just inserted, whose form opens by itself. A cancelled one is taken out again. */
const fresh = new WeakMap<LexicalEditor, Set<NodeKey>>();

export function markBlockFresh(editor: LexicalEditor, key: NodeKey) {
  const keys = fresh.get(editor) ?? new Set<NodeKey>();

  keys.add(key);
  fresh.set(editor, keys);
}

export const isBlockFresh = (editor: LexicalEditor, key: NodeKey) =>
  fresh.get(editor)?.has(key) ?? false;

export function saveBlock(
  editor: LexicalEditor,
  key: NodeKey,
  block: EditorNativeBlock,
) {
  fresh.get(editor)?.delete(key);
  editor.update(() => {
    const node = $getNodeByKey(key);

    if ($isEditorBlockNode(node)) node.setBlock(block);
  });
}

/** Closes the form with nothing changed. */
export function leaveBlock(editor: LexicalEditor, key: NodeKey) {
  if (!fresh.get(editor)?.delete(key)) return;
  editor.update(() => {
    const node = $getNodeByKey(key);

    if (!$isEditorBlockNode(node)) return;
    node.selectNext();
    node.remove();
  });
}

interface Mark {
  start: number;
  end: number;
}

/** New words in place of old ones. What was before and after the change keeps its marks. */
export function rewrite(value: unknown, text: string) {
  const old =
    value && typeof value === "object" ? (value as Record<string, unknown>) : {};
  const before =
    typeof value === "string" ? value : typeof old.text === "string" ? old.text : "";

  if (before === text) return typeof value === "string" ? { text } : value;

  const most = Math.min(before.length, text.length);
  let head = 0;
  let tail = 0;

  while (head < most && before[head] === text[head]) head++;
  while (
    tail < most - head &&
    before[before.length - 1 - tail] === text[text.length - 1 - tail]
  ) {
    tail++;
  }

  const cut = before.length - tail;
  const moved = text.length - before.length;
  const place = (at: number, end: boolean) =>
    at <= head ? at : at >= cut ? at + moved : end ? cut + moved : head;
  const marks = (Array.isArray(old.marks) ? (old.marks as Mark[]) : [])
    .map((mark) => ({
      ...mark,
      start: place(mark.start, false),
      end: place(mark.end, true),
    }))
    .filter((mark) => mark.end > mark.start);
  const { marks: _, ...rest } = old;

  return { ...rest, text, ...(marks.length ? { marks } : null) };
}
