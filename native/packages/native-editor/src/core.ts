import { useCallback, useEffect, useRef, useState } from "react";
import { useControllableState, useEvent, type TextInputRef } from "@virtari-packages/native-utils";
import { createHistory, recordHistory, travelHistory } from "./history";
import { createEditorValue, getUnit, isTextBlock, replaceBlock, withUnitText, type EditorUnit } from "@virtari-packages/native-editor-document";
import type { EditorBlock, EditorSelection, EditorText, EditorTyping, EditorValue } from "@virtari-packages/native-editor-document";

export interface Caret extends EditorSelection { key: string | null }
interface Snapshot { value: EditorValue; caret: Caret }

export interface CoreOptions {
  value?: EditorValue;
  defaultValue?: EditorValue;
  onValueChange?: (value: EditorValue) => void;
}

/** The document, its history, and which input has the caret. Everything else in the editor is built on this. */
export function useEditorCore({ value: given, defaultValue, onValueChange }: CoreOptions) {
  const [initial] = useState(() => defaultValue ?? createEditorValue());
  const [value, setValue] = useControllableState<EditorValue>({ value: given, defaultValue: initial, onChange: onValueChange });
  const latest = useRef(value);
  latest.current = value;

  const inputs = useRef(new Map<string, TextInputRef>());
  const [focused, setFocused] = useState<string | null>(null);
  const [selection, setSelection] = useState<EditorSelection>({ start: 0, end: 0 });
  const caret = useRef<Caret>({ key: null, start: 0, end: 0 });
  /** Marks switched on or off for the next characters typed. */
  const [typing, setTyping] = useState<EditorTyping>({});
  const [forced, setForced] = useState<({ key: string } & EditorSelection) | undefined>(undefined);
  const [resync, setResync] = useState<{ key: string; n: number } | undefined>(undefined);
  const wanted = useRef<({ key: string } & EditorSelection) | null>(null);
  const history = useRef(createHistory<Snapshot>());
  const [steps, setSteps] = useState({ undo: false, redo: false });

  /** Stores a change. Changes with the same `key` inside a second share one undo step. */
  const commit = useCallback((next: EditorValue, key = "") => {
    if (next === latest.current) return;
    recordHistory(history.current, { value: latest.current, caret: { ...caret.current } }, key);
    setSteps({ undo: true, redo: false });
    latest.current = next;
    setValue(next);
  }, [setValue]);

  const replace = useCallback((id: string, blocks: EditorBlock[], key?: string) => commit(replaceBlock(latest.current, id, blocks), key), [commit]);
  const setText = useCallback((unit: EditorUnit, next: EditorText, key?: string) => replace(unit.block.id, [withUnitText(unit, next)], key), [replace]);

  const place = useCallback(() => {
    const target = wanted.current;
    const input = target ? inputs.current.get(target.key) : undefined;
    if (!target || !input) return;
    wanted.current = null;
    input.focus();
    caret.current = { ...target };
    setSelection({ start: target.start, end: target.end });
    setForced({ ...target });
  }, []);
  /** Puts the caret into a block or cell, also one that is only about to be drawn. */
  const focusUnit = useCallback((key: string, start: number, end = start) => { wanted.current = { key, start, end }; queueMicrotask(place); }, [place]);
  // Runs after every render: a block that was just created has its input only now.
  useEffect(place);

  const register = useCallback((key: string, input: TextInputRef | null) => {
    if (!input) { inputs.current.delete(key); return; }
    inputs.current.set(key, input);
    // A table or code block arrives after its first render, when the effect above has already run.
    if (wanted.current?.key === key) queueMicrotask(place);
  }, [place]);

  /** Makes an input take the document's text again, after a change was refused or rewritten. */
  const refresh = useCallback((key: string) => setResync((now) => ({ key, n: now?.key === key ? now.n + 1 : 1 })), []);

  const travel = useEvent((direction: "undo" | "redo") => {
    const next = travelHistory(history.current, { value: latest.current, caret: { ...caret.current } }, direction);
    if (!next) return;
    setSteps({ undo: history.current.past.length > 0, redo: history.current.future.length > 0 });
    latest.current = next.value;
    setValue(next.value);
    const at = getUnit(next.value, next.caret.key) ?? getUnit(next.value, caret.current.key);
    const fallback = next.value.blocks.find(isTextBlock);
    if (focused === null) return;
    const size = at?.text.text.length ?? 0, back = at && next.caret.key === at.key ? next.caret : caret.current;
    if (at) focusUnit(at.key, Math.min(back.start, size), Math.min(back.end, size));
    else if (fallback) focusUnit(fallback.id, fallback.text.length);
  });

  return {
    value, latest, inputs, caret, focused, setFocused, selection, setSelection, typing, setTyping, forced, setForced, resync, refresh,
    steps, commit, replace, setText, focusUnit, register, travel,
  };
}

export type EditorCore = ReturnType<typeof useEditorCore>;
