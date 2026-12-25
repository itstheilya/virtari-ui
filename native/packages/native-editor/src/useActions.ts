import { useState } from "react";
import { Platform, Share } from "react-native";
import { useEvent } from "@virtari-packages/native-utils";
import type { EditorCore } from "./core";
import { toHTML } from "@virtari-packages/native-editor-document";
import { toMarkdown } from "@virtari-packages/native-editor-document";
import {
  addMark, cellKey, createBlock, createBlockId, createItem, createTable, itemKey, duplicateBlocks, editTable, getUnit, hasMark, indentBlock, isTextBlock, markAt, moveBlocks,
  removeBlocks, removeMark, setBlockType, toPlainText, toggleMark,
} from "@virtari-packages/native-editor-document";
import type { EditorBlockRenderer } from "./row-types";
import type { EditorAlignment, EditorBlock, EditorBlockType, EditorCommentThread, EditorSelection, EditorTableAction, EditorToggleMark, EditorValue } from "@virtari-packages/native-editor-document";

export interface EditorImage { src: string; alt?: string; caption?: string; aspectRatio?: number }
export interface EditorCopy { text: string; markdown: string; html: string; blocks: EditorBlock[] }

export interface ActionOptions {
  slash: string | null;
  onRequestImage?: () => Promise<EditorImage | null | undefined>;
  renderBlock?: Record<string, EditorBlockRenderer>;
  comments?: EditorCommentThread[];
  onCommentsChange?: (comments: EditorCommentThread[]) => void;
  onCopyBlocks?: (copy: EditorCopy) => void;
}

export type EditorEntry =
  | { kind: "link"; key: string; href: string; range: EditorSelection; existing: boolean }
  | { kind: "comment"; key: string; range: EditorSelection; quote: string }
  | { kind: "video"; key: string; empty: boolean; slashed: boolean };

/** Everything a tool, a shortcut or the ref can do to the document. */
export function useActions(core: EditorCore, options: ActionOptions) {
  const { latest, caret, commit, replace, setText, focusUnit } = core;
  const [entry, setEntry] = useState<EditorEntry | null>(null);
  /** Ids of the chosen blocks while block selection is on, otherwise null. */
  const [picked, setPicked] = useState<string[] | null>(null);
  const here = () => getUnit(latest.current, core.focused ?? caret.current.key);
  const range = (): EditorSelection => ({ start: caret.current.start, end: caret.current.end });
  const marked = () => { const unit = getUnit(latest.current, caret.current.key); return unit && (unit.cell || unit.item || (isTextBlock(unit.block) && unit.block.type !== "code")) ? unit : null; };

  const mark = useEvent((type: EditorToggleMark) => {
    const unit = marked();
    if (!unit) return;
    const at = range();
    if (at.start === at.end) core.setTyping((now) => ({ ...now, [type]: !(now[type] ?? hasMark(unit.text, type, at)) }));
    else setText(unit, toggleMark(unit.text, type, at));
  });

  /** Colors the selection, or what is typed next. Null takes the color away. */
  const color = useEvent((type: "color" | "highlight", value: string | null) => {
    const unit = marked();
    if (!unit) return;
    const at = range();
    if (at.start === at.end) core.setTyping((now) => ({ ...now, [type]: value }));
    else setText(unit, value ? addMark(unit.text, { type, ...at, color: value }) : removeMark(unit.text, type, at));
  });

  const insertAfter = (block: EditorBlock, made: EditorBlock, empty: boolean) => {
    const after = createBlock();
    // An empty paragraph gives its place to the new block.
    replace(block.id, empty ? [made, after] : [block, made, after]);
    if (made.type === "table") focusUnit(cellKey(made.id, made.table!.rows[0]![0]!.id), 0);
    else focusUnit(after.id, 0);
  };

  /** Turns the focused block into another kind. A divider, image, table or embed is inserted after it. */
  const turnInto = useEvent((type: EditorBlockType, kind?: string) => {
    const unit = here();
    if (!unit) return;
    const { block } = unit;
    const slashed = options.slash !== null && !unit.cell && !unit.item;
    const base: EditorBlock = slashed ? { id: block.id, type: block.type, text: "", ...(block.indent ? { indent: block.indent } : null) } : block;
    const empty = !base.text && base.type === "paragraph";
    if (type === "divider") { insertAfter(base, createBlock("divider"), empty); return; }
    if (type === "table") { insertAfter(base, createBlock("table", { table: createTable() }), empty); return; }
    if (type === "image") {
      void options.onRequestImage?.().then((image) => {
        if (!image?.src) return;
        insertAfter(base, createBlock("image", { text: image.alt ?? "", src: image.src, ...(image.caption ? { caption: image.caption } : null), ...(image.aspectRatio ? { aspectRatio: image.aspectRatio } : null) }), empty);
      }, () => {});
      return;
    }
    if (type === "toc") { insertAfter(base, createBlock("toc"), empty); return; }
    if (type === "math") { insertAfter(base, createBlock("math"), empty); return; }
    if (type === "tabs" || type === "steps" || type === "carousel") {
      const made = createBlock(type, { items: [createItem(), createItem()] });
      replace(block.id, empty ? [made, createBlock()] : [base, made, createBlock()]);
      focusUnit(itemKey(made.id, made.items![0]!.id, "title"), 0);
      return;
    }
    // A video is asked for by its address, in the bar.
    if (type === "video") { setEntry({ kind: "video", key: block.id, empty, slashed }); return; }
    if (type === "file") return;
    if (type === "embed") {
      const renderer = kind ? options.renderBlock?.[kind] : undefined;
      if (!kind || !renderer) return;
      void Promise.resolve(renderer.create ? renderer.create() : {}).then((fields) => { if (fields) insertAfter(base, createBlock("embed", { ...fields, kind }), empty); }, () => {});
      return;
    }
    if (unit.cell || unit.item || !isTextBlock(block)) return;
    replace(block.id, [setBlockType(base, type)]);
    focusUnit(block.id, Math.min(caret.current.start, base.text.length), Math.min(caret.current.end, base.text.length));
  });

  const indent = useEvent((by: 1 | -1) => { const unit = here(); if (unit) commit(indentBlock(latest.current, unit.block.id, by)); });
  const align = useEvent((value: EditorAlignment) => {
    const unit = here();
    if (!unit || !isTextBlock(unit.block) || unit.block.type === "code") return;
    const { align: _old, ...rest } = unit.block;
    replace(unit.block.id, [value === "start" ? rest : { ...rest, align: value }]);
  });

  const linkOpen = useEvent(() => {
    const unit = marked();
    if (!unit) return;
    const at = range(), existing = markAt(unit.text, "link", at);
    if (!existing && at.start === at.end) return;
    setEntry({ kind: "link", key: unit.key, href: existing?.href ?? "", range: existing && at.start === at.end ? { start: existing.start, end: existing.end } : at, existing: Boolean(existing) });
  });
  /** An address links the range, "" removes the link, null cancels. */
  const linkDone = useEvent((href: string | null) => {
    if (entry?.kind !== "link") return;
    const unit = getUnit(latest.current, entry.key);
    if (unit && href !== null) setText(unit, href ? addMark(unit.text, { type: "link", ...entry.range, href }) : removeMark(unit.text, "link", entry.range));
    setEntry(null);
    focusUnit(entry.key, entry.range.end);
  });

  /** An address puts a video after the block it was asked from. Null or nothing cancels. */
  const videoDone = useEvent((src: string | null) => {
    if (entry?.kind !== "video") return;
    const block = latest.current.blocks.find((item) => item.id === entry.key);
    setEntry(null);
    if (!block) return;
    if (!src) { focusUnit(block.id, block.text.length); return; }
    const base: EditorBlock = entry.slashed ? { id: block.id, type: block.type, text: "", ...(block.indent ? { indent: block.indent } : null) } : block;
    insertAfter(base, createBlock("video", { src }), entry.empty);
  });

  const commentOpen = useEvent(() => {
    const unit = marked();
    const at = range();
    if (unit && at.start !== at.end) setEntry({ kind: "comment", key: unit.key, range: at, quote: unit.text.text.slice(at.start, at.end) });
  });
  /** Saves the note on the range and tells the app. Null cancels. */
  const commentDone = useEvent((body: string | null) => {
    if (entry?.kind !== "comment") return;
    const unit = getUnit(latest.current, entry.key);
    if (unit && body?.trim()) {
      const thread: EditorCommentThread = { id: createBlockId(), quote: entry.quote, body: body.trim(), createdAt: new Date().toISOString(), status: "open" };
      setText(unit, addMark(unit.text, { type: "comment", ...entry.range, id: thread.id }));
      options.onCommentsChange?.([...(options.comments ?? []), thread]);
    }
    setEntry(null);
    focusUnit(entry.key, entry.range.end);
  });

  /** Changes the table the caret is in. `remove` deletes it. */
  const table = useEvent((action: EditorTableAction | "remove", id?: string, row?: number, column?: number) => {
    const unit = id ? getUnit(latest.current, id) : here();
    const grid = unit?.block.table;
    if (!unit || !grid) return;
    if (action === "remove") { commit(removeBlocks(latest.current, [unit.block.id])); return; }
    const at = { row: row ?? unit.cell?.row ?? 0, column: column ?? unit.cell?.column ?? 0 };
    const next = editTable(grid, action, at.row, at.column);
    if (next === grid) return;
    replace(unit.block.id, [{ ...unit.block, table: next }]);
    // The caret stays in the cell it was in, or goes to its neighbour when that cell is gone.
    const keep = unit.cell ? grid.rows[at.row]![at.column]!.id : undefined;
    const still = next.rows.flat().find((cell) => cell.id === keep) ?? next.rows[Math.min(at.row, next.rows.length - 1)]![Math.min(at.column, next.rows[0]!.length - 1)]!;
    if (unit.cell) focusUnit(cellKey(unit.block.id, still.id), Math.min(caret.current.start, still.text.length));
  });

  const patch = useEvent((id: string, fields: Partial<EditorBlock>) => {
    const block = latest.current.blocks.find((item) => item.id === id);
    if (!block) return;
    const next = { ...block, ...fields } as Record<string, unknown>;
    for (const name of Object.keys(next)) if (next[name] === undefined) delete next[name];
    replace(id, [next as unknown as EditorBlock], `patch:${id}:${Object.keys(fields).join()}`);
  });

  /* ── Block selection ─────────────────────────────────────────────── */

  const pick = useEvent((id: string) => setPicked((now) => (now === null ? [id] : now.includes(id) ? now.filter((item) => item !== id) : [...now, id])));
  const chosen = (): EditorBlock[] => latest.current.blocks.filter((block) => picked?.includes(block.id));
  const pickedMove = useEvent((by: 1 | -1) => { if (picked) commit(moveBlocks(latest.current, picked, by)); });
  const pickedDuplicate = useEvent(() => { if (picked) commit(duplicateBlocks(latest.current, picked)); });
  const pickedRemove = useEvent(() => { if (picked) { commit(removeBlocks(latest.current, picked)); setPicked([]); } });
  const pickedTurnInto = useEvent((type: EditorBlockType) => {
    if (!picked) return;
    commit({ ...latest.current, blocks: latest.current.blocks.map((block) => (picked.includes(block.id) && isTextBlock(block) ? setBlockType(block, type) : block)) });
  });
  const pickedCopy = useEvent(() => {
    const blocks = chosen();
    if (!blocks.length) return;
    const part: EditorValue = { version: 1, blocks };
    const copy: EditorCopy = { text: toPlainText(part), markdown: toMarkdown(part), html: toHTML(part), blocks };
    if (options.onCopyBlocks) { options.onCopyBlocks(copy); return; }
    // React Native has no clipboard of its own. The share sheet has Copy on both systems.
    if (Platform.OS === "web") void (globalThis.navigator as { clipboard?: { writeText(text: string): Promise<void> } } | undefined)?.clipboard?.writeText(copy.markdown).catch(() => {});
    else void Share.share({ message: copy.markdown }).catch(() => {});
  });

  const fold = useEvent((id: string) => {
    const block = latest.current.blocks.find((item) => item.id === id);
    if (!block) return;
    const { collapsed, ...rest } = block;
    replace(id, [collapsed ? rest : { ...rest, collapsed: true }]);
  });
  const check = useEvent((id: string) => {
    const block = latest.current.blocks.find((item) => item.id === id);
    if (block) replace(id, [{ ...block, checked: !block.checked }]);
  });
  const remove = useEvent((id: string) => commit(removeBlocks(latest.current, [id])));
  /** Adds blocks after the focused one, or at the end. */
  const insert = useEvent((blocks: EditorBlock[]) => {
    const unit = here(), all = latest.current.blocks;
    const at = unit ? unit.index + 1 : all.length;
    commit({ ...latest.current, blocks: [...all.slice(0, at), ...blocks, ...all.slice(at)] });
  });
  return {
    entry, picked, setPicked, mark, color, turnInto, indent, align, linkOpen, linkDone, videoDone, commentOpen, commentDone, table, patch, pick, pickedMove, pickedDuplicate,
    pickedRemove, pickedTurnInto, pickedCopy, fold, check, remove, insert,
  };
}

export type EditorActions = ReturnType<typeof useActions>;
