import { useEffect, useMemo, useRef } from "react";
import { Platform } from "react-native";
import { useEvent } from "@virtari-packages/native-utils";
import type { InputHandlers } from "./BlockInput";
import type { EditorCore } from "./core";
import {
  addMark, changeText, createBlock, deleteWholeMentions, diffText, editTable, editorMetrics, getUnit, hiddenBlocks, indentBlock, isListBlock, isTextBlock,
  mergeBlocks, nextCell, cellKey, setBlockType, shortcutFor, splitBlock, type EditorUnit,
} from "@virtari-packages/native-editor-document";
import { limitBlocks, pasteBlocks, pasteInto } from "./paste";
import { autoLink, inlineShortcut, isUrl } from "./typing";
import type { EditorBlock, EditorBlockType, EditorMarkType, EditorSelection, EditorText } from "@virtari-packages/native-editor-document";

export interface EditingOptions {
  markdownShortcuts: boolean;
  autoLinks: boolean;
  blockTypes: readonly EditorBlockType[];
  /** Marks typing and pasting may make. */
  marks: readonly EditorMarkType[];
  maxLength?: number;
  onFocus?: () => void;
  onBlur?: () => void;
}

const WEB = Platform.OS === "web";
const count = (text: string) => [...text.replace(/[\n\t]/g, "")].length;

/** What the inputs report, turned into changes of the document: typing, Enter, Backspace, Tab, paste and the shortcuts typed as Markdown. */
export function useEditing(core: EditorCore, options: EditingOptions): InputHandlers {
  const { latest, caret, commit, replace, setText, focusUnit, refresh } = core;
  const expected = useRef<number | null>(null);
  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (blurTimer.current) clearTimeout(blurTimer.current); }, []);

  /** Typing inside one text: marks follow, a closed Markdown pair becomes a mark, an address followed by a space becomes a link. */
  const typed = (unit: EditorText, text: string, inserted: string, at: number, hint?: number): { text: EditorText; caret?: number } => {
    let next = changeText(unit, text, core.typing, hint);
    if (inserted.length !== 1) return { text: next };
    const end = at + 1;
    if (options.markdownShortcuts && "*_`~".includes(inserted)) {
      const made = inlineShortcut(next, end, options.marks);
      if (made) return { text: made.unit, caret: made.caret };
    }
    if (options.autoLinks && /\s/.test(inserted) && options.marks.includes("link")) next = autoLink(next, at);
    return { text: next };
  };

  const moveCell = (unit: EditorUnit, by: 1 | -1) => {
    const table = unit.block.table!, { row, column } = unit.cell!;
    const next = nextCell(table, row, column, by);
    if (next) { focusUnit(cellKey(unit.block.id, next.id), next.text.length); return; }
    if (by < 0) return;
    // Next in the last cell starts a new row.
    const grown = editTable(table, "rowBelow", row, column);
    replace(unit.block.id, [{ ...unit.block, table: grown }]);
    focusUnit(cellKey(unit.block.id, grown.rows[row + 1]![0]!.id), 0);
  };

  const apply = (unit: EditorUnit, incoming: string, hint?: number) => {
    const { key, block } = unit;
    let text = incoming, hold: number | undefined;
    const whole = deleteWholeMentions(unit.text, text, hint);
    if (whole) { text = whole.text; hold = whole.caret; hint = whole.caret; }
    let edit = diffText(unit.text.text, text, hint);
    if (options.maxLength !== undefined && edit.inserted.length > edit.removed) {
      const room = options.maxLength - (editorMetrics(latest.current).characterCount - count(unit.text.text.slice(edit.at, edit.at + edit.removed)));
      const kept = [...edit.inserted].slice(0, Math.max(0, room - 0)).join("");
      if (count(edit.inserted) > room) {
        text = unit.text.text.slice(0, edit.at) + kept + unit.text.text.slice(edit.at + edit.removed);
        hold = edit.at + kept.length;
        edit = { ...edit, inserted: kept };
        if (text === unit.text.text) return;
      }
    }
    expected.current = edit.at + edit.inserted.length;
    const until = edit.at + edit.removed;

    if (unit.item) {
      // A title is one line. A body keeps its line breaks.
      const made = typed(unit.text, unit.item.part === "title" ? text.replace(/\n+/g, " ") : text, edit.inserted, edit.at, hint);
      setText(unit, made.text, `type:${key}`);
      if ((made.caret ?? hold) !== undefined) focusUnit(key, (made.caret ?? hold)!);
      return;
    }
    if (unit.cell) {
      if (edit.inserted === "\t" && !edit.removed) { moveCell(unit, 1); return; }
      const made = typed(unit.text, text.replace(/\n+/g, " "), edit.inserted, edit.at, hint);
      setText(unit, made.text, `type:${key}`);
      if ((made.caret ?? hold) !== undefined) focusUnit(key, (made.caret ?? hold)!);
      return;
    }

    if (block.type === "code") {
      // Enter twice at the end of a code block leaves it.
      if (edit.inserted === "\n" && edit.at + 1 === text.length && text.endsWith("\n\n")) {
        const after = createBlock();
        replace(key, [{ ...block, text: text.slice(0, -2) }, after]);
        focusUnit(after.id, 0);
      } else replace(key, [{ ...block, text }], `type:${key}`);
      return;
    }

    if (edit.inserted === "\t" && !edit.removed) { commit(indentBlock(latest.current, key, 1)); return; }

    if (edit.inserted === "\n" || edit.inserted === "\r\n") {
      let base = edit.removed ? changeText(block, block.text.slice(0, edit.at) + block.text.slice(until)) : block;
      if (options.autoLinks && options.marks.includes("link")) base = autoLink(base, edit.at);
      const split = splitBlock(base, edit.at);
      replace(key, split.blocks);
      focusUnit(split.focus, 0);
      return;
    }

    if (edit.inserted.includes("\n")) {
      const pasted = limitBlocks(pasteBlocks(edit.inserted), options.blockTypes, options.marks);
      const made = pasteInto(block, edit.at, until, pasted);
      replace(key, made.blocks);
      focusUnit(made.focus.id, made.focus.at);
      return;
    }

    if (options.markdownShortcuts && block.type === "paragraph" && !edit.removed) {
      const type = shortcutFor(text);
      if (type && options.blockTypes.includes(type)) {
        const fresh: EditorBlock = { id: key, type: "paragraph", text: "", ...(block.indent ? { indent: block.indent } : null) };
        if (type === "divider") {
          const after = createBlock();
          replace(key, [createBlock("divider"), after]);
          focusUnit(after.id, 0);
        } else {
          replace(key, [{ ...setBlockType(fresh, type), ...(type === "check" && /x/i.test(text) ? { checked: true } : null) }]);
          focusUnit(key, 0);
        }
        return;
      }
    }

    // An address pasted over words links them.
    if (edit.removed && isUrl(edit.inserted) && options.marks.includes("link") && block.text.slice(edit.at, until).trim()) {
      replace(key, [addMark(block, { type: "link", start: edit.at, end: until, href: /^www\./i.test(edit.inserted.trim()) ? `https://${edit.inserted.trim()}` : edit.inserted.trim() })]);
      focusUnit(key, until);
      return;
    }

    const made = typed(block, text, edit.inserted, edit.at, hint);
    setText(unit, made.text, `type:${key}`);
    if ((made.caret ?? hold) !== undefined) focusUnit(key, (made.caret ?? hold)!);
  };

  const change = useEvent((key: string, text: string, hint?: number) => {
    const unit = getUnit(latest.current, key);
    if (!unit || unit.text.text === text) return;
    const before = unit.text.text;
    apply(unit, text, hint);
    // The input shows what was typed. When the document kept its text, nothing is drawn again, so the input is told to take it back.
    const after = getUnit(latest.current, key)?.text.text;
    if (after === before && after !== text) refresh(key);
  });

  const select = useEvent((key: string, next: EditorSelection) => {
    const length = getUnit(latest.current, key)?.text.text.length ?? 0;
    const range = { start: Math.min(next.start, length), end: Math.min(next.end, length) };
    if (core.forced?.key === key) core.setForced(undefined);
    caret.current = { key, ...range };
    if (core.focused === key && (range.start !== core.selection.start || range.end !== core.selection.end)) core.setSelection(range);
    // The caret went somewhere typing did not put it, so what was armed for the next character no longer applies.
    if ((expected.current !== range.start || range.start !== range.end) && Object.keys(core.typing).length) core.setTyping({});
    expected.current = null;
  });

  const key = useEvent((id: string, pressed: string, shift?: boolean, guard?: boolean): boolean => {
    const unit = getUnit(latest.current, id);
    if (!unit) return false;
    const { block, index } = unit;
    // A title is one line, so Enter does nothing in it.
    if (unit.item) return pressed === "Enter" && unit.item.part === "title";
    if (unit.cell) {
      // On the web Tab and Enter arrive as keys. On a device they arrive as text and as the Next key.
      if (pressed === "Tab" || (pressed === "Enter" && WEB && !shift)) { moveCell(unit, pressed === "Tab" && shift ? -1 : 1); return true; }
      return false;
    }
    if (pressed === "Tab") {
      if (block.type === "code") return false;
      commit(indentBlock(latest.current, id, shift ? -1 : 1));
      return true;
    }
    if (pressed !== "Backspace") return false;
    if (!guard && (caret.current.key !== id || caret.current.start !== 0 || caret.current.end !== 0)) return false;
    if (guard) refresh(id);
    const { blocks } = latest.current;
    if ((block.indent ?? 0) > 0 && (isListBlock(block) || block.type === "paragraph")) { commit(indentBlock(latest.current, id, -1)); focusUnit(id, 0); return true; }
    if (block.type !== "paragraph") {
      if (block.type === "code" && block.text) return false;
      replace(id, [setBlockType(block, "paragraph")]);
      focusUnit(id, 0);
      return true;
    }
    const hidden = hiddenBlocks(blocks);
    let above = index - 1;
    while (above >= 0 && hidden.has(blocks[above]!.id)) above--;
    const previous = blocks[above];
    if (!previous) return false;
    if (previous.type === "table") {
      const last = previous.table?.rows.at(-1)?.at(-1);
      if (last) focusUnit(cellKey(previous.id, last.id), last.text.length);
      if (!block.text) replace(id, []);
      return true;
    }
    if (!isTextBlock(previous)) { replace(previous.id, []); return true; }
    commit({ ...latest.current, blocks: blocks.flatMap((item) => (item.id === id ? [] : item.id === previous.id ? [mergeBlocks(previous, block)] : [item])) });
    focusUnit(previous.id, previous.text.length);
    return true;
  });

  const submit = useEvent((id: string) => {
    const unit = getUnit(latest.current, id);
    if (unit?.cell && !WEB) moveCell(unit, 1);
  });

  const focus = useEvent((id: string) => {
    if (blurTimer.current) { clearTimeout(blurTimer.current); blurTimer.current = null; }
    if (core.focused === null) options.onFocus?.();
    if (core.focused === id) return;
    core.setFocused(id);
    core.setTyping({});
    if (caret.current.key !== id) {
      const end = getUnit(latest.current, id)?.text.text.length ?? 0;
      caret.current = { key: id, start: end, end };
    }
    core.setSelection({ start: caret.current.start, end: caret.current.end });
  });

  const blur = useEvent((id: string) => {
    // Focus moving to another block blurs this one first. Waiting a moment keeps the bar from leaving and coming back.
    if (blurTimer.current) clearTimeout(blurTimer.current);
    blurTimer.current = setTimeout(() => {
      blurTimer.current = null;
      core.setFocused((now) => {
        if (now === id) options.onBlur?.();
        return now === id ? null : now;
      });
    }, 80);
  });

  const { register } = core;
  // One object for the life of the editor: every row holds it, and a new one would draw them all again.
  return useMemo(() => ({ register, change, select, key, submit, focus, blur }), [register, change, select, key, submit, focus, blur]);
}
