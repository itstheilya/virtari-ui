/* Pasted text: what blocks it holds, and how they join the block they are pasted into. */
import { fromHTML, looksLikeHtml } from "@virtari-packages/native-editor-document";
import { fromMarkdown } from "@virtari-packages/native-editor-document";
import { joinText, sliceText, withMarks } from "@virtari-packages/native-editor-document";
import { createBlock, headingLevel, isListBlock, isTextBlock } from "@virtari-packages/native-editor-document";
import type { EditorBlock, EditorBlockType, EditorMarkType } from "@virtari-packages/native-editor-document";

/** Reads pasted text as HTML when it is HTML, otherwise as Markdown in which every line is its own block. */
export function pasteBlocks(text: string): EditorBlock[] {
  const clean = text.replace(/\r\n?/g, "\n");
  if (looksLikeHtml(clean)) return fromHTML(clean).blocks;
  const blocks = clean.trim() ? fromMarkdown(clean, { breaks: true }).blocks : [];
  // A break at the very start or end is a break in the document too: the text around the paste goes onto its own line.
  return [...(clean.startsWith("\n") ? [createBlock()] : []), ...blocks, ...(clean.endsWith("\n") && clean.length > 1 ? [createBlock()] : [])];
}

/** Turns what an editor does not offer into what it does: other block types become paragraphs, other marks are dropped. */
export function limitBlocks(blocks: EditorBlock[], types: readonly EditorBlockType[], marks?: readonly EditorMarkType[]): EditorBlock[] {
  return blocks.flatMap((block): EditorBlock[] => {
    let next = block;
    if (!types.includes(block.type)) {
      if (block.type === "table") return (block.table?.rows ?? []).map((row) => createBlock("paragraph", { text: row.map((cell) => cell.text).join(" ") }));
      if (!isTextBlock(block)) return block.type === "image" && block.caption ? [createBlock("paragraph", { text: block.caption })] : [];
      const fallback = headingLevel(block.type) ? (["h3", "h2", "h1"] as const).find((type) => types.includes(type)) : undefined;
      next = { id: block.id, type: fallback ?? "paragraph", text: block.text, ...(block.marks && block.type !== "code" ? { marks: block.marks } : null) };
    }
    return [marks && next.marks ? withMarks(next, next.marks.filter((mark) => marks.includes(mark.type))) : next];
  });
}

/**
 * Puts pasted blocks where `block[from, to)` was. The first pasted paragraph
 * joins the text before the caret, the text after it joins the last one, and
 * in a list or quote plain lines become items of it.
 */
export function pasteInto(block: EditorBlock, from: number, to: number, pasted: EditorBlock[]): { blocks: EditorBlock[]; focus: { id: string; at: number } } {
  const head = sliceText(block, 0, from), tail = sliceText(block, to, block.text.length);
  const { marks: _marks, ...shell } = block;
  const follows = isListBlock(block) || block.type === "quote";
  const plain = pasted.every((item) => item.type === "paragraph" && !item.indent);
  const list = follows && plain
    ? pasted.map((item): EditorBlock => ({ ...item, type: block.type, ...(block.type === "check" ? { checked: false } : null), ...(block.indent ? { indent: block.indent } : null) }))
    : pasted;
  const [first, ...rest] = list;
  if (!first) return { blocks: [block], focus: { id: block.id, at: from } };
  const out: EditorBlock[] = [];
  const joins = first.type === "paragraph" || (follows && plain);
  if (joins) out.push({ ...shell, ...joinText(head, first) });
  else {
    if (head.text || block.type !== "paragraph") out.push({ ...shell, ...head });
    out.push(first);
  }
  out.push(...rest);
  const last = out[out.length - 1]!;
  if (isTextBlock(last) && last.type !== "code") {
    const at = last.text.length;
    const { marks: _old, ...rest2 } = last;
    out[out.length - 1] = { ...rest2, ...joinText(last, tail) };
    return { blocks: out, focus: { id: last.id, at } };
  }
  const after = createBlock("paragraph", tail);
  out.push(after);
  return { blocks: out, focus: { id: after.id, at: 0 } };
}
