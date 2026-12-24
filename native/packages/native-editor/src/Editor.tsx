import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref } from "react";
import { Keyboard, Linking, View, type StyleProp, type ViewStyle } from "react-native";
import { useSharedValue } from "react-native-reanimated";
import { useFieldControl, useTheme } from "@virtari-packages/native-core";
import { fieldFrameStyle } from "@virtari-packages/native-primitives";
import { useControllableState, useEvent, type TextInputRef } from "@virtari-packages/native-utils";
import { EditorBlockRow, type BlockHandlers, type DragState } from "./EditorBlock";
import { EditorToolbar } from "./EditorToolbar";
import { EDITOR_LABELS, type EditorLabels } from "./labels";
import { toMarkdown } from "./markdown";
import {
  addMark, changeText, createBlock, createEditorValue, diffText, hasMark, isTextBlock, linkAt, mergeBlocks, moveBlock, ordinalOf, removeMark,
  setBlockType, shortcutFor, toggleMark,
  type EditorBlock, type EditorBlockType, type EditorMarkType, type EditorSelection, type EditorValue,
} from "./model";

export interface EditorImage { src: string; alt?: string; aspectRatio?: number }

export interface EditorHandle {
  focus: () => void;
  blur: () => void;
  undo: () => void;
  redo: () => void;
  /** Applies to the selection in the focused block, or to what is typed next when nothing is selected. */
  toggleMark: (type: Exclude<EditorMarkType, "link">) => void;
  /** Turns the focused block into another kind. A divider or image is inserted after it. */
  setBlockType: (type: EditorBlockType) => void;
  getValue: () => EditorValue;
  toMarkdown: () => string;
}

export interface EditorProps {
  value?: EditorValue;
  defaultValue?: EditorValue;
  onValueChange?: (value: EditorValue) => void;
  /** Shows the document as text. Links can be pressed. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Shown in an empty document. */
  placeholder?: string;
  autoFocus?: boolean;
  /** `field` has the frame of an input. `plain` has none, for a full-screen document. */
  variant?: "field" | "plain";
  /** The formatting bar above the keyboard. Default true. */
  toolbar?: boolean;
  /** Typing `/` at the start of an empty block offers block types in the bar. Default true. */
  slashMenu?: boolean;
  /** `# `, `- `, `1. `, `[] `, `> `, three backticks and `---` at the start of a paragraph change its type. Default true. */
  markdownShortcuts?: boolean;
  /** A grip beside every block to reorder it with a finger. Default true. */
  draggableBlocks?: boolean;
  /** Block types the bar offers, in order. `image` is offered only with `onRequestImage`. */
  blockTypes?: EditorBlockType[];
  /** Called when an image is asked for. Open your picker, upload, and resolve with the address, or with nothing to cancel. */
  onRequestImage?: () => Promise<EditorImage | null | undefined>;
  /** Level a read-only "Heading 1" is announced at, so the document fits under the screen's own title. Default 2. */
  headingLevel?: number;
  /** A link was pressed in a read-only document. Default opens it with `Linking`. */
  onLinkPress?: (href: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  /** Built-in words, for translation. */
  labels?: Partial<EditorLabels>;
  accessibilityLabel?: string;
  invalid?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<EditorHandle>;
  testID?: string;
}

const ALL_BLOCKS: EditorBlockType[] = ["paragraph", "h1", "h2", "h3", "bullet", "number", "check", "quote", "code", "divider", "image"];
const HISTORY = 100;
const COALESCE = 1000;

/**
 * A block editor made of native text inputs: one per block, so the system
 * keyboard, selection handles, autocorrect and dictation all work as they do
 * in any text field.
 */
export function Editor({
  value: given, defaultValue, onValueChange, readOnly: ownReadOnly, disabled: ownDisabled, placeholder, autoFocus = false, variant = "field",
  toolbar = true, slashMenu = true, markdownShortcuts = true, draggableBlocks = true, blockTypes = ALL_BLOCKS, onRequestImage, onLinkPress, headingLevel = 2,
  onFocus, onBlur, labels: ownLabels, accessibilityLabel, invalid: ownInvalid, style, ref, testID,
}: EditorProps) {
  const theme = useTheme();
  const field = useFieldControl({ accessibilityLabel, disabled: ownDisabled, readOnly: ownReadOnly, invalid: ownInvalid });
  const editable = !field.readOnly && !field.disabled;
  const labels = useMemo<EditorLabels>(() => ({
    ...EDITOR_LABELS, ...ownLabels, blocks: { ...EDITOR_LABELS.blocks, ...ownLabels?.blocks }, marks: { ...EDITOR_LABELS.marks, ...ownLabels?.marks },
  }), [ownLabels]);
  const [initial] = useState(() => defaultValue ?? createEditorValue());
  const [value, setValue] = useControllableState<EditorValue>({ value: given, defaultValue: initial, onChange: onValueChange });
  const latest = useRef(value);
  latest.current = value;

  const inputs = useRef(new Map<string, TextInputRef>());
  const [focused, setFocused] = useState<string | null>(null);
  const [selection, setSelection] = useState<EditorSelection>({ start: 0, end: 0 });
  const caret = useRef<{ id: string | null } & EditorSelection>({ id: null, start: 0, end: 0 });
  /** Marks switched on or off for the next characters typed. */
  const [typing, setTyping] = useState<Partial<Record<EditorMarkType, boolean>>>({});
  const expected = useRef<number | null>(null);
  const [forced, setForced] = useState<({ id: string } & EditorSelection) | null>(null);
  const wanted = useRef<{ id: string; at: number } | null>(null);
  const [link, setLink] = useState<{ id: string; href: string; range: EditorSelection; existing: boolean } | null>(null);
  const history = useRef<{ past: EditorValue[]; future: EditorValue[]; key: string; time: number }>({ past: [], future: [], key: "", time: 0 });
  const [steps, setSteps] = useState({ undo: false, redo: false });

  const from = useSharedValue(-1), to = useSharedValue(-1), y = useSharedValue(0);
  const rows = useSharedValue<Array<{ y: number; h: number }>>([]);
  const drag = useMemo<DragState>(() => ({ from, to, y, rows }), [from, to, y, rows]);
  const boxes = useRef(new Map<string, { y: number; h: number }>());

  /** Stores a change. Changes with the same `key` inside a second share one undo step, so a word is not undone letter by letter. */
  const commit = useCallback((next: EditorValue, key = "") => {
    const now = Date.now(), log = history.current;
    if (!key || key !== log.key || now - log.time > COALESCE) {
      log.past.push(latest.current);
      if (log.past.length > HISTORY) log.past.shift();
    }
    log.future = [];
    log.key = key;
    log.time = now;
    setSteps({ undo: true, redo: false });
    latest.current = next;
    setValue(next);
  }, [setValue]);

  const replace = useCallback((id: string, blocks: EditorBlock[], key?: string) => {
    const current = latest.current;
    commit({ ...current, blocks: current.blocks.flatMap((block) => (block.id === id ? blocks : [block])) }, key);
  }, [commit]);

  const focusBlock = useCallback((id: string, at: number) => { wanted.current = { id, at }; }, []);
  // Runs after every render: a block that was just created has its input only now.
  useEffect(() => {
    const target = wanted.current;
    if (!target) return;
    const input = inputs.current.get(target.id);
    if (!input) return;
    wanted.current = null;
    input.focus();
    caret.current = { id: target.id, start: target.at, end: target.at };
    setSelection({ start: target.at, end: target.at });
    setForced({ id: target.id, start: target.at, end: target.at });
  });

  useEffect(() => {
    if (!autoFocus || !editable) return;
    const first = latest.current.blocks.find(isTextBlock);
    if (first) focusBlock(first.id, first.text.length);
    setSteps((now) => ({ ...now }));
  // Only on mount.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const publishRows = useCallback(() => {
    rows.value = latest.current.blocks.map((block) => boxes.current.get(block.id) ?? { y: 0, h: 0 });
  }, [rows]);
  // The move has been committed, so the rows are in their new places and the offsets that showed it must go in the same frame.
  useLayoutEffect(() => {
    from.value = -1;
    to.value = -1;
    y.value = 0;
    publishRows();
  }, [value.blocks, from, to, y, publishRows]);

  const blurTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (blurTimer.current) clearTimeout(blurTimer.current); }, []);

  const change = useEvent((id: string, text: string) => {
    const block = latest.current.blocks.find((item) => item.id === id);
    if (!block || block.text === text) return;
    const edit = diffText(block.text, text);
    expected.current = edit.at + edit.inserted.length;

    if (block.type === "code") {
      // Enter twice at the end of a code block leaves it.
      if (edit.inserted === "\n" && edit.at + 1 === text.length && text.endsWith("\n\n")) {
        const after = createBlock();
        replace(id, [{ ...block, text: text.slice(0, -2) }, after]);
        focusBlock(after.id, 0);
      } else replace(id, [{ ...block, text }], `type:${id}`);
      return;
    }

    if (edit.inserted.includes("\n")) {
      if (!block.text && block.type !== "paragraph") { replace(id, [setBlockType(block, "paragraph")]); focusBlock(id, 0); return; }
      const follows: EditorBlockType = block.type === "bullet" || block.type === "number" || block.type === "check" || block.type === "quote" ? block.type : "paragraph";
      if (edit.at === 0 && edit.inserted === "\n" && !edit.removed) {
        // Enter at the very start pushes the block down. It keeps its input, and so its focus.
        replace(id, [createBlock(follows), block]);
        focusBlock(id, 0);
        return;
      }
      const whole = changeText(block, text, typing);
      const pieces: EditorBlock[] = [];
      let start = 0;
      const cut = (end: number) => {
        const marks = (whole.marks ?? []).filter((mark) => mark.end > start && mark.start < end).map((mark) => ({ ...mark, start: Math.max(mark.start, start) - start, end: Math.min(mark.end, end) - start }));
        const fields = marks.length ? { text: whole.text.slice(start, end), marks } : { text: whole.text.slice(start, end) };
        if (pieces.length) pieces.push(createBlock(follows, follows === "check" ? { ...fields, checked: false } : fields));
        else { const { marks: _marks, ...rest } = block; pieces.push({ ...rest, ...fields }); }
        start = end + 1;
      };
      for (let i = edit.at; i < edit.at + edit.inserted.length; i++) if (whole.text[i] === "\n") cut(i);
      cut(whole.text.length);
      replace(id, pieces);
      const last = pieces[pieces.length - 1]!;
      focusBlock(last.id, edit.inserted.length - edit.inserted.lastIndexOf("\n") - 1);
      return;
    }

    if (markdownShortcuts && block.type === "paragraph" && !edit.removed) {
      const type = shortcutFor(text);
      if (type && blockTypes.includes(type)) {
        if (type === "divider") {
          const after = createBlock();
          replace(id, [createBlock("divider"), after]);
          focusBlock(after.id, 0);
        } else {
          replace(id, [setBlockType({ id, type: "paragraph", text: "" }, type)]);
          focusBlock(id, 0);
        }
        return;
      }
    }
    replace(id, [changeText(block, text, typing)], `type:${id}`);
  });

  const select = useEvent((id: string, next: EditorSelection) => {
    if (forced?.id === id) setForced(null);
    caret.current = { id, ...next };
    if (focused === id && (next.start !== selection.start || next.end !== selection.end)) setSelection(next);
    // The caret went somewhere typing did not put it, so what was armed for the next character no longer applies.
    if (expected.current !== next.start || next.start !== next.end) { if (Object.keys(typing).length) setTyping({}); }
    expected.current = null;
  });

  const key = useEvent((id: string, pressed: string): boolean => {
    if (pressed !== "Backspace" || caret.current.id !== id || caret.current.start !== 0 || caret.current.end !== 0) return false;
    const { blocks } = latest.current;
    const index = blocks.findIndex((block) => block.id === id);
    const block = blocks[index];
    if (!block) return false;
    if (block.type !== "paragraph") {
      if (block.type === "code" && block.text) return false;
      replace(id, [setBlockType(block, "paragraph")]);
      focusBlock(id, 0);
      return true;
    }
    const previous = blocks[index - 1];
    if (!previous) return false;
    if (!isTextBlock(previous)) { replace(previous.id, []); return true; }
    const merged = previous.type === "code" ? { ...previous, text: previous.text + block.text } : mergeBlocks(previous, block);
    commit({ ...latest.current, blocks: blocks.flatMap((item) => (item.id === id ? [] : item.id === previous.id ? [merged] : [item])) });
    focusBlock(previous.id, previous.text.length);
    return true;
  });

  const focus = useEvent((id: string) => {
    if (blurTimer.current) { clearTimeout(blurTimer.current); blurTimer.current = null; }
    if (focused === null) onFocus?.();
    if (focused !== id) {
      setFocused(id);
      setTyping({});
      if (caret.current.id !== id) {
        const end = latest.current.blocks.find((block) => block.id === id)?.text.length ?? 0;
        caret.current = { id, start: end, end };
      }
      setSelection({ start: caret.current.start, end: caret.current.end });
    }
  });
  const blur = useEvent((id: string) => {
    // Focus moving to another block blurs this one first. Waiting a moment keeps the bar from leaving and coming back.
    if (blurTimer.current) clearTimeout(blurTimer.current);
    blurTimer.current = setTimeout(() => {
      blurTimer.current = null;
      setFocused((now) => {
        if (now === id) onBlur?.();
        return now === id ? null : now;
      });
    }, 80);
  });

  const check = useEvent((id: string) => {
    const block = latest.current.blocks.find((item) => item.id === id);
    if (block) replace(id, [{ ...block, checked: !block.checked }]);
  });
  const remove = useEvent((id: string) => {
    const { blocks } = latest.current;
    replace(id, blocks.length === 1 ? [createBlock()] : []);
  });
  const layout = useEvent((id: string, top: number, height: number) => {
    const known = boxes.current.get(id);
    if (known && Math.abs(known.y - top) < 0.5 && Math.abs(known.h - height) < 0.5) return;
    boxes.current.set(id, { y: top, h: height });
    if (from.value < 0) publishRows();
  });
  const dragEnd = useEvent((start: number, end: number) => {
    if (start === end) { from.value = -1; to.value = -1; y.value = 0; return; }
    commit(moveBlock(latest.current, start, end));
  });
  const step = useEvent((id: string, by: number) => {
    const index = latest.current.blocks.findIndex((block) => block.id === id);
    const moved = moveBlock(latest.current, index, index + by);
    if (moved !== latest.current) commit(moved);
  });
  const openLink = useEvent((href: string) => { if (onLinkPress) onLinkPress(href); else void Linking.openURL(href).catch(() => {}); });
  const register = useCallback((id: string, input: TextInputRef | null) => {
    if (input) inputs.current.set(id, input);
    else inputs.current.delete(id);
  }, []);
  const handlers = useMemo<BlockHandlers>(() => ({ register, change, select, key, focus, blur, check, remove, layout, dragEnd, step, link: openLink }),
    [register, change, select, key, focus, blur, check, remove, layout, dragEnd, step, openLink]);

  const current = value.blocks.find((block) => block.id === focused) ?? null;
  const marksEnabled = current !== null && isTextBlock(current) && current.type !== "code";
  const active = useMemo(() => {
    const result: Partial<Record<EditorMarkType, boolean>> = {};
    if (!current || !marksEnabled) return result;
    for (const type of ["bold", "italic", "strike", "code"] as const) result[type] = typing[type] ?? hasMark(current, type, selection);
    result.link = Boolean(linkAt(current, selection));
    return result;
  }, [current, marksEnabled, typing, selection]);
  const slash = slashMenu && current && current.type !== "code" ? /^\/(\w*)$/.exec(current.text)?.[1] ?? null : null;

  const mark = useEvent((type: Exclude<EditorMarkType, "link">) => {
    const block = latest.current.blocks.find((item) => item.id === caret.current.id);
    if (!block || !isTextBlock(block) || block.type === "code") return;
    const range = { start: caret.current.start, end: caret.current.end };
    if (range.start === range.end) setTyping((now) => ({ ...now, [type]: !(now[type] ?? hasMark(block, type, range)) }));
    else replace(block.id, [toggleMark(block, type, range)]);
  });

  const turnInto = useEvent((type: EditorBlockType) => {
    const block = latest.current.blocks.find((item) => item.id === (focused ?? caret.current.id));
    if (!block) return;
    const text = slash !== null ? "" : block.text;
    const base: EditorBlock = slash !== null ? { id: block.id, type: block.type, text: "" } : block;
    if (type === "divider" || type === "image") {
      const insert = (made: EditorBlock) => {
        const after = createBlock();
        // An empty paragraph gives its place to the new block.
        replace(block.id, text || block.type !== "paragraph" ? [base, made, after] : [made, after]);
        focusBlock(after.id, 0);
      };
      if (type === "divider") { insert(createBlock("divider")); return; }
      void onRequestImage?.().then((image) => {
        if (image?.src) insert(createBlock("image", { text: image.alt ?? "", src: image.src, ...(image.aspectRatio ? { aspectRatio: image.aspectRatio } : null) }));
      }, () => {});
      return;
    }
    replace(block.id, [setBlockType(base, type)]);
    focusBlock(block.id, Math.min(caret.current.start, text.length));
  });

  const linkOpen = useEvent(() => {
    const block = latest.current.blocks.find((item) => item.id === caret.current.id);
    if (!block) return;
    const range = { start: caret.current.start, end: caret.current.end };
    const existing = linkAt(block, range);
    if (!existing && range.start === range.end) return;
    setLink({ id: block.id, href: existing?.href ?? "", range: existing && range.start === range.end ? { start: existing.start, end: existing.end } : range, existing: Boolean(existing) });
  });
  const linkDone = useEvent((href: string | null) => {
    if (!link) return;
    const block = latest.current.blocks.find((item) => item.id === link.id);
    if (block && href !== null) replace(block.id, [href ? addMark(block, { type: "link", ...link.range, href }) : removeMark(block, "link", link.range)]);
    setLink(null);
    focusBlock(link.id, link.range.end);
  });

  const travel = useEvent((direction: "undo" | "redo") => {
    const log = history.current;
    const source = direction === "undo" ? log.past : log.future, sink = direction === "undo" ? log.future : log.past;
    const next = source.pop();
    if (!next) return;
    sink.push(latest.current);
    log.key = "";
    setSteps({ undo: log.past.length > 0, redo: log.future.length > 0 });
    latest.current = next;
    setValue(next);
    const at = next.blocks.find((block) => block.id === caret.current.id) ?? next.blocks.find(isTextBlock);
    if (at && focused !== null) focusBlock(at.id, Math.min(caret.current.start, at.text.length));
  });
  const hide = useEvent(() => {
    if (focused) inputs.current.get(focused)?.blur();
    Keyboard.dismiss();
  });

  useImperativeHandle(ref, () => ({
    focus: () => {
      const target = latest.current.blocks.find((block) => block.id === caret.current.id) ?? [...latest.current.blocks].reverse().find(isTextBlock);
      if (target) inputs.current.get(target.id)?.focus();
    },
    blur: hide,
    undo: () => travel("undo"),
    redo: () => travel("redo"),
    toggleMark: mark,
    setBlockType: turnInto,
    getValue: () => latest.current,
    toMarkdown: () => toMarkdown(latest.current),
  }), [hide, travel, mark, turnInto]);

  const offered = useMemo(() => blockTypes.filter((type) => type !== "image" || Boolean(onRequestImage)), [blockTypes, onRequestImage]);
  const empty = value.blocks.length === 1 && value.blocks[0]!.type === "paragraph" && !value.blocks[0]!.text;
  const framed = variant === "field";

  return (
    <View
      testID={testID}
      accessibilityLabel={field.accessibilityProps.accessibilityLabel ?? labels.editor}
      accessibilityHint={field.accessibilityProps.accessibilityHint}
      style={[
        framed ? [fieldFrameStyle(theme, { focused: focused !== null, disabled: field.disabled, readOnly: field.readOnly, status: field.invalid ? "error" : undefined, radius: theme.radius.textarea }), { padding: theme.space[3], minHeight: theme.size.md * 2 }] : null,
        field.disabled ? { opacity: theme.opacity.disabled } : null,
        style,
      ]}
    >
      {value.blocks.map((block, index) => (
        <EditorBlockRow
          key={block.id}
          block={block}
          index={index}
          count={value.blocks.length}
          ordinal={block.type === "number" ? ordinalOf(value.blocks, index) : 0}
          previous={value.blocks[index - 1]?.type}
          editable={editable}
          draggable={editable && draggableBlocks && value.blocks.length > 1}
          placeholder={empty ? placeholder ?? labels.placeholder : focused === block.id && block.type !== "paragraph" ? labels.blocks[block.type] : undefined}
          forced={forced?.id === block.id ? forced : undefined}
          headingLevel={headingLevel}
          labels={labels}
          drag={drag}
          on={handlers}
        />
      ))}
      {toolbar && editable ? (
        <EditorToolbar
          open={focused !== null || link !== null}
          labels={labels}
          active={active}
          marksEnabled={marksEnabled}
          linkEnabled={Boolean(active.link) || selection.start !== selection.end}
          blockType={current?.type ?? null}
          blockTypes={offered}
          slash={slash}
          link={link ? link.href : null}
          canUndo={steps.undo}
          canRedo={steps.redo}
          onMark={mark}
          onBlock={turnInto}
          onLinkOpen={linkOpen}
          onLinkApply={linkDone}
          onLinkRemove={() => linkDone("")}
          onLinkCancel={() => linkDone(null)}
          onUndo={() => travel("undo")}
          onRedo={() => travel("redo")}
          onHide={hide}
        />
      ) : null}
    </View>
  );
}
