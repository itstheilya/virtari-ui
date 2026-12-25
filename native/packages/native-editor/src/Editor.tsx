import { useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type Ref, type RefObject } from "react";
import { Keyboard, Linking, Platform, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { CornerInside, useDirection, useFieldControl, useTheme } from "@virtari-packages/native-core";
import { EditorToolbar, ToolbarLinkEntry, type ToolbarSuggestion } from "@virtari-packages/native-editor-toolbar";
import { fieldFrameStyle, useWindowClass } from "@virtari-packages/native-primitives";
import { useEvent, type ScrollViewRef, type ViewRef } from "@virtari-packages/native-utils";
import { CommentEntry } from "./CommentEntry";
import { useEditorCore } from "./core";
import { EDITOR, FRAME, HeadingsContext, blockText, type EditorHeading } from "./Editor.tokens";
import { EditorBlockRow } from "./EditorBlock";
import { FindBar } from "./FindBar";
import { toHTML } from "@virtari-packages/native-editor-document";
import { mergeLabels, type EditorLabels } from "./labels";
import { toMarkdown } from "@virtari-packages/native-editor-document";
import { TOGGLE_MARKS, childrenEnd, getUnit, hasMark, headingLevel as levelOf, hiddenBlocks, isTextBlock, markAt, moveBlockNear, ordinalsOf } from "@virtari-packages/native-editor-document";
import type { BlockHandlers, EditorBlockRenderer, RowShared } from "./row-types";
import { shortcutOf, type KeyInfo } from "./shortcuts";
import { StatusBar } from "./StatusBar";
import { ALL_TOOLS, blockChoices, chooseBlock, editorTools, type EditorTool } from "./tools";
import { insertMention } from "./typing";
import type { EditorAlignment, EditorBlock, EditorBlockType, EditorCommentThread, EditorMarkType, EditorTableAction, EditorToggleMark, EditorValue } from "@virtari-packages/native-editor-document";
import { useActions, type EditorCopy, type EditorImage } from "./useActions";
import { useEditing } from "./useEditing";
import { useFind } from "./useFind";
import { useMentions, type EditorMentionSource } from "./useMentions";
import { useScrolling } from "./useScrolling";

export interface EditorHandle {
  focus: () => void;
  blur: () => void;
  undo: () => void;
  redo: () => void;
  /** Applies to the selection in the focused block, or to what is typed next when nothing is selected. */
  toggleMark: (type: EditorToggleMark) => void;
  /** Colors the selection or what is typed next. Null removes the color. */
  setColor: (type: "color" | "highlight", color: string | null) => void;
  /** Turns the focused block into another kind. A divider, image or table is inserted after it. */
  setBlockType: (type: EditorBlockType) => void;
  setAlignment: (align: EditorAlignment) => void;
  indent: () => void;
  outdent: () => void;
  /** Adds blocks after the focused one, or at the end. */
  insertBlocks: (blocks: EditorBlock[]) => void;
  /** Changes the table the caret is in. */
  editTable: (action: EditorTableAction | "remove") => void;
  /** Starts block selection with these blocks chosen, or ends it with null. */
  selectBlocks: (ids: string[] | null) => void;
  openFind: (query?: string) => void;
  closeFind: () => void;
  getValue: () => EditorValue;
  toMarkdown: () => string;
  toHTML: () => string;
}

export interface EditorProps {
  value?: EditorValue;
  defaultValue?: EditorValue;
  onValueChange?: (value: EditorValue) => void;
  /** Shows the document as text. Links can be pressed, toggles open and close. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Shown in an empty document. */
  placeholder?: string;
  autoFocus?: boolean;
  /** `field` has the frame of an input. `plain` has none, for a full-screen document. */
  variant?: "field" | "plain";
  /** The formatting bar. Default true. */
  toolbar?: boolean;
  /** Where the bar is: on the keyboard, or above the document. `auto` picks the keyboard in a compact window and the top in a wider one. Default `auto`. */
  toolbarPlacement?: "auto" | "keyboard" | "top";
  /** The features the bar offers, which also limits shortcuts and what a paste keeps. Default all. */
  tools?: EditorTool[];
  /** Typing `/` at the start of an empty block offers block types in the bar. Default true. */
  slashMenu?: boolean;
  /** `# `, `- `, `1. `, `[] `, `> `, three backticks and `---` at the start of a paragraph change its type, and `**bold**`, `_italic_`, `` `code` `` and `~~strike~~` become marks. Default true. */
  markdownShortcuts?: boolean;
  /** A web or mail address followed by a space becomes a link. Default true. */
  autoLinks?: boolean;
  /** A grip beside every block to reorder it with a finger, and to choose blocks. Default true. */
  draggableBlocks?: boolean;
  /** Block types the bar offers, in order. `image` is offered only with `onRequestImage`. */
  blockTypes?: EditorBlockType[];
  /** Called when an image is asked for. Open your picker, upload, and resolve with the address, or with nothing to cancel. */
  onRequestImage?: () => Promise<EditorImage | null | undefined>;
  /** Blocks of your own, by `kind`. Each draws an `embed` block; one with a `label` is offered in the block list. */
  renderBlock?: Record<string, EditorBlockRenderer>;
  /** People, tags and the like: what to offer after `@`, `#` or another character. */
  mentions?: EditorMentionSource[];
  /** Notes on ranges of text. Open ones are painted; give `onCommentsChange` to let people add them. */
  comments?: EditorCommentThread[];
  onCommentsChange?: (comments: EditorCommentThread[]) => void;
  /** A commented range was pressed in a read-only document. */
  onCommentPress?: (id: string) => void;
  /** The most characters the document may hold. More is not accepted. */
  maxLength?: number;
  /** Words and characters under the document. Default false. */
  statusBar?: boolean;
  /** The editor scrolls its own content. Give it a height or `flex: 1` through `style`. */
  scroll?: boolean;
  /** The scroll view the editor sits in, so it can keep the caret in view and scroll while a block is dragged. */
  scrollRef?: RefObject<ScrollViewRef | null>;
  /** Block selection copies. Default: the clipboard on web, the share sheet on iOS and Android. */
  onCopyBlocks?: (copy: EditorCopy) => void;
  /** Android only: opens each block with an invisible character, for a keyboard that reports no key for Backspace at the start. It stops such a block from starting with a capital by itself. Default false. */
  backspaceGuard?: boolean;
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

const ALL_BLOCKS: EditorBlockType[] = ["paragraph", "h1", "h2", "h3", "h4", "h5", "h6", "bullet", "number", "check", "quote", "callout", "toggle", "code", "divider", "table", "image", "video", "toc"];
const WEB = Platform.OS === "web";

/**
 * A block editor made of native text inputs: one per block, so the system
 * keyboard, selection handles, autocorrect and dictation all work as they do
 * in any text field.
 */
export function Editor({
  value: given, defaultValue, onValueChange, readOnly: ownReadOnly, disabled: ownDisabled, placeholder, autoFocus = false, variant = "field",
  toolbar = true, toolbarPlacement = "auto", tools = ALL_TOOLS, slashMenu = true, markdownShortcuts = true, autoLinks = true, draggableBlocks = true,
  blockTypes = ALL_BLOCKS, onRequestImage, renderBlock, mentions, comments, onCommentsChange, onCommentPress, maxLength, statusBar = false, scroll = false,
  scrollRef: outerScroll, onCopyBlocks, backspaceGuard = false, onLinkPress, headingLevel = 2, onFocus, onBlur, labels: ownLabels, accessibilityLabel,
  invalid: ownInvalid, style, ref, testID,
}: EditorProps) {
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const window = useWindowClass();
  const field = useFieldControl({ accessibilityLabel, disabled: ownDisabled, readOnly: ownReadOnly, invalid: ownInvalid });
  const editable = !field.readOnly && !field.disabled;
  const labels = useMemo(() => mergeLabels(ownLabels), [ownLabels]);
  const core = useEditorCore({ value: given, defaultValue, onValueChange });
  const { value, latest, caret, focused, selection, typing } = core;

  const offered = useMemo(() => blockTypes.filter((type) => type !== "image" || Boolean(onRequestImage)), [blockTypes, onRequestImage]);
  const marks = useMemo<EditorMarkType[]>(() => [...(["bold", "italic", "underline", "strike", "code", "sub", "sup", "link", "color", "highlight"] as const).filter((type) => tools.includes(type)), "mention", "comment"], [tools]);
  const current = getUnit(value, focused);
  const marksEnabled = current !== null && (Boolean(current.cell || current.item) || (isTextBlock(current.block) && current.block.type !== "code"));
  const slashes = slashMenu && tools.includes("blocks") && offered.length > 1;
  const slash = slashes && current && !current.cell && !current.item && current.block.type !== "code" ? /^\/([\w ]*)$/.exec(current.block.text)?.[1] ?? null : null;

  const actions = useActions(core, { slash, onRequestImage, renderBlock, comments, onCommentsChange, onCopyBlocks });
  const input = useEditing(core, { markdownShortcuts, autoLinks, blockTypes: offered, marks, maxLength, onFocus, onBlur });
  const find = useFind(core);
  const mention = useMentions(editable ? mentions : undefined, marksEnabled ? current!.text : null, selection);
  const { picked, entry } = actions;

  const placement = toolbarPlacement === "auto" ? (window.size === "compact" ? "keyboard" : "top") : toolbarPlacement;
  const [inset, setInset] = useState(0);
  const innerScroll = useRef<ScrollViewRef>(null);
  const scrollRef = scroll ? innerScroll : outerScroll;
  const { drag, reveal, jump, dragStart, dragScroll } = useScrolling(scrollRef, inset, window.height);
  const columnRef = useRef<ViewRef>(null);

  // Headings are gathered only for a document with a table of contents, and handed on only when one of them changed.
  const outline = useMemo(() => (value.blocks.some((block) => block.type === "toc") ? value.blocks.filter((block) => levelOf(block.type)).map((block) => `${block.id}\t${levelOf(block.type)}\t${block.text}`).join("\n") : ""), [value.blocks]);
  const headings = useMemo<EditorHeading[]>(() => (outline ? outline.split("\n").map((line) => { const [id, level, ...text] = line.split("\t"); return { id: id!, level: Number(level), text: text.join("\t") }; }).filter((heading) => heading.text.trim()) : []), [outline]);

  const hidden = useMemo(() => hiddenBlocks(value.blocks), [value.blocks]);
  const ordinals = useMemo(() => { const numbers = ordinalsOf(value.blocks); return new Map(value.blocks.map((block, index) => [block.id, numbers[index]!])); }, [value.blocks]);
  const visible = useMemo(() => (hidden.size ? value.blocks.filter((block) => !hidden.has(block.id)) : value.blocks), [value.blocks, hidden]);
  // Toggles of one group that follow each other are one accordion: each row learns where it stands in the frame.
  const frames = useMemo(() => {
    if (!visible.some((block) => block.group)) return null;
    const map = new Map<string, number>();
    for (let i = 0; i < visible.length;) {
      const head = visible[i]!;
      if (head.type !== "toggle" || !head.group) { i++; continue; }
      const base = head.indent ?? 0, start = i;
      let end = i;
      while (end < visible.length && visible[end]!.type === "toggle" && visible[end]!.group === head.group && (visible[end]!.indent ?? 0) === base) end = childrenEnd(visible, end);
      for (let row = start; row < end; row++) {
        const top = visible[row]!.type === "toggle" && (visible[row]!.indent ?? 0) === base;
        map.set(visible[row]!.id, base * FRAME.base + (top ? FRAME.head : 0) + (row === start ? FRAME.first : 0) + (row === end - 1 ? FRAME.last : 0));
      }
      i = end;
    }
    return map;
  }, [visible]);
  const shown = useRef(visible);
  shown.current = visible;
  const boxes = useRef(new Map<string, { y: number; h: number }>());
  const publishRows = useEvent(() => { drag.rows.value = shown.current.map((block) => boxes.current.get(block.id) ?? { y: 0, h: 0 }); });
  // The move has been committed, so the rows are in their new places and the offsets that showed it must go in the same frame.
  useLayoutEffect(() => {
    drag.from.value = -1;
    drag.to.value = -1;
    drag.y.value = 0;
    drag.scrolled.value = 0;
    publishRows();
  }, [visible, drag, publishRows]);

  useEffect(() => {
    if (!autoFocus || !editable) return;
    const first = latest.current.blocks.find(isTextBlock);
    if (first) core.focusUnit(first.id, first.text.length);
  // Only on mount.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The caret stays above the keyboard and the bar: after typing, after the caret moves, and when the keyboard comes up.
  const length = current?.text.text.length ?? 0;
  useEffect(() => {
    if (!focused || !current || !scrollRef) return;
    void reveal(core.inputs.current.get(focused), blockText(theme, current.cell ? "paragraph" : current.block.type).lineHeight ?? 24, selection.end, length);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focused, selection.end, length, inset, scrollRef]);

  const openLink = useEvent((href: string) => { if (onLinkPress) onLinkPress(href); else void Linking.openURL(href).catch(() => {}); });
  const pressComment = useEvent((id: string) => onCommentPress?.(id));
  const layout = useEvent((id: string, top: number, height: number) => {
    const known = boxes.current.get(id);
    if (known && Math.abs(known.y - top) < 0.5 && Math.abs(known.h - height) < 0.5) return;
    boxes.current.set(id, { y: top, h: height });
    if (drag.from.value < 0) publishRows();
  });
  const near = (from: number, to: number) => {
    const moved = shown.current[from], target = shown.current[to];
    return moved && target ? moveBlockNear(latest.current, moved.id, target.id, to > from ? "after" : "before") : latest.current;
  };
  const dragEnd = useEvent((from: number, to: number) => {
    dragScroll(0);
    if (from === to) { drag.from.value = -1; drag.to.value = -1; drag.y.value = 0; drag.scrolled.value = 0; return; }
    core.commit(near(from, to));
  });
  const step = useEvent((id: string, by: number) => {
    const from = shown.current.findIndex((block) => block.id === id);
    core.commit(near(from, from + by));
  });
  const pick = useEvent((id: string) => { hide(); actions.pick(id); });
  const jumpTo = useEvent((id: string) => { const box = boxes.current.get(id); if (box) void jump(columnRef.current, box.y); });
  const tableAt = useEvent((id: string, action: EditorTableAction, row: number, column: number) => actions.table(action, id, row, column));
  const handlers = useMemo<BlockHandlers>(() => ({
    ...input, check: actions.check, fold: actions.fold, remove: actions.remove, patch: actions.patch, table: tableAt, layout, dragStart, dragScroll, dragEnd, step, pick,
    link: openLink, comment: pressComment, jump: jumpTo,
  }), [jumpTo, input, actions.check, actions.fold, actions.remove, actions.patch, tableAt, layout, dragStart, dragScroll, dragEnd, step, pick, openLink, pressComment]);

  const open = useMemo(() => comments?.filter((thread) => thread.status === "open").map((thread) => thread.id).join("\n"), [comments]);
  const openComments = useMemo(() => (open === undefined ? undefined : new Set(open ? open.split("\n") : [])), [open]);
  const selecting = picked !== null;
  const several = value.blocks.length > 1;
  const shared = useMemo<RowShared>(() => ({
    editable, draggable: editable && draggableBlocks && several, guard: backspaceGuard && Platform.OS === "android", rtl, headingLevel, labels, drag, on: handlers, renderBlock, comments: openComments,
  }), [editable, draggableBlocks, several, backspaceGuard, rtl, headingLevel, labels, drag, handlers, renderBlock, openComments]);

  const active = useMemo(() => {
    const result: Partial<Record<EditorToggleMark | "link", boolean>> & { color?: string; highlight?: string } = {};
    if (!current || !marksEnabled) return result;
    for (const type of TOGGLE_MARKS) result[type] = typing[type] ?? hasMark(current.text, type, selection);
    result.link = Boolean(markAt(current.text, "link", selection));
    const at = selection.start === selection.end ? { start: Math.max(0, selection.start - 1), end: selection.start } : selection;
    for (const type of ["color", "highlight"] as const) result[type] = typing[type] === null ? undefined : typing[type] ?? (at.end > at.start ? markAt(current.text, type, at)?.color : undefined);
    return result;
  }, [current, marksEnabled, typing, selection]);

  const hide = useEvent(() => {
    if (focused) core.inputs.current.get(focused)?.blur();
    Keyboard.dismiss();
  });
  const openFind = useEvent((query?: string) => { if (query !== undefined) find.search(query); find.setOpen(true); });
  const undo = useEvent(() => core.travel("undo"));
  const redo = useEvent(() => core.travel("redo"));

  const run = useEvent((event: { nativeEvent: KeyInfo; preventDefault?: () => void }) => {
    const shortcut = shortcutOf(event.nativeEvent);
    if (!shortcut || !editable) return;
    const allowed = shortcut.do === "mark" ? tools.includes(shortcut.mark) : shortcut.do === "block" ? tools.includes("blocks") && offered.includes(shortcut.block)
      : shortcut.do === "undo" || shortcut.do === "redo" ? tools.includes("history") : shortcut.do === "indent" || shortcut.do === "outdent" ? tools.includes("indent") : tools.includes(shortcut.do);
    if (!allowed) return;
    event.preventDefault?.();
    switch (shortcut.do) {
      case "mark": actions.mark(shortcut.mark); break;
      case "block": actions.turnInto(shortcut.block); break;
      case "link": actions.linkOpen(); break;
      case "undo": undo(); break;
      case "redo": redo(); break;
      case "find": openFind(); break;
      case "indent": actions.indent(1); break;
      case "outdent": actions.indent(-1); break;
    }
  });

  useImperativeHandle(ref, () => ({
    focus: () => {
      const target = getUnit(latest.current, caret.current.key) ?? getUnit(latest.current, [...latest.current.blocks].reverse().find(isTextBlock)?.id);
      if (target) core.inputs.current.get(target.key)?.focus();
    },
    blur: hide,
    undo,
    redo,
    toggleMark: actions.mark,
    setColor: actions.color,
    setBlockType: actions.turnInto,
    setAlignment: actions.align,
    indent: () => actions.indent(1),
    outdent: () => actions.indent(-1),
    insertBlocks: actions.insert,
    editTable: actions.table,
    selectBlocks: actions.setPicked,
    openFind,
    closeFind: () => find.setOpen(false),
    getValue: () => latest.current,
    toMarkdown: () => toMarkdown(latest.current),
    toHTML: () => toHTML(latest.current),
  }), [hide, undo, redo, actions.mark, actions.color, actions.turnInto, actions.align, actions.indent, actions.insert, actions.table, actions.setPicked, openFind, find, latest, caret, core]);

  // The bar is built again only when something it shows has changed, not on every letter typed.
  const toolState = { theme, rtl, labels, tools, blockTypes: offered, renderBlock, current, selection, active, typing, steps: core.steps, comments: Boolean(onCommentsChange), actions, onUndo: undo, onRedo: redo, onFind: openFind };
  const toolsNow = useRef(toolState);
  toolsNow.current = toolState;
  const grid = current?.cell ? current.block.table : undefined;
  const signature = JSON.stringify([
    picked, current?.block.id, current?.block.type, current?.block.align, current?.block.indent, current?.cell, grid?.rows.length, grid?.rows[0]?.length, grid?.header, grid?.rows.map((cells) => cells.map((cell) => (cell.rowSpan ?? 1) * 100 + (cell.colSpan ?? 1)).join()).join(), current?.item,
    selection.start !== selection.end, active, core.steps, Boolean(onCommentsChange),
  ]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const groups = useMemo(() => editorTools(toolsNow.current), [signature, theme, rtl, labels, tools, offered, renderBlock]);
  const items = mention && !(mention.loading && !mention.items.length) ? mention.items : null;
  const suggestions = useMemo<ToolbarSuggestion[] | null>(() => {
    if (selecting) return null;
    if (slash !== null) {
      const wanted = slash.trim().toLowerCase();
      return blockChoices({ blockTypes: offered, renderBlock, labels }).filter((choice) => choice.label.toLowerCase().includes(wanted)).map(({ key, label, icon }) => ({ key, label, icon }));
    }
    return items ? items.map((item) => ({ key: item.id, label: item.label, description: item.description, icon: item.icon, leading: item.leading })) : null;
  }, [selecting, slash, items, offered, renderBlock, labels]);
  const suggest = useEvent((key: string) => {
    if (slash !== null) { chooseBlock(actions, key); return; }
    const item = mention?.items.find((candidate) => candidate.id === key);
    if (!item || !mention || !current) return;
    const made = insertMention(current.text, mention.query, item, mention.query.trigger);
    core.setText(current, made.unit);
    core.focusUnit(current.key, made.caret);
  });

  const empty = value.blocks.length === 1 && value.blocks[0]!.type === "paragraph" && !value.blocks[0]!.text;
  const framed = variant === "field";
  const barOpen = placement === "top" || focused !== null || entry !== null || selecting;
  const slashed = slash !== null;
  const bar = useMemo(() => (toolbar && editable ? (
    <EditorToolbar
      open={barOpen}
      placement={placement}
      groups={groups}
      entry={entry?.kind === "link"
        ? <ToolbarLinkEntry href={entry.href} existing={entry.existing} onApply={(href) => actions.linkDone(href)} onRemove={() => actions.linkDone("")} onCancel={() => actions.linkDone(null)} />
        : entry?.kind === "video" ? <ToolbarLinkEntry href="" existing={false} labels={{ address: labels.video.address }} onApply={(href) => actions.videoDone(href)} onRemove={() => actions.videoDone(null)} onCancel={() => actions.videoDone(null)} />
        : entry?.kind === "comment" ? <CommentEntry labels={labels.comment} onDone={actions.commentDone} /> : undefined}
      suggestions={suggestions}
      onSuggestion={suggest}
      suggestionsLabel={slashed ? labels.turnInto : labels.mentions}
      suggestionsEmpty={slashed ? undefined : labels.noResults}
      onHide={hide}
      onInsetChange={setInset}
      labels={{ toolbar: labels.toolbar, hideKeyboard: labels.hideKeyboard }}
    />
  ) : null), [toolbar, editable, barOpen, placement, groups, entry, suggestions, suggest, slashed, labels, hide, actions.linkDone, actions.videoDone, actions.commentDone]);

  const rows = visible.map((block, index) => (
    <EditorBlockRow
      key={block.id}
      block={block}
      index={index}
      last={index === visible.length - 1}
      ordinal={ordinals.get(block.id) ?? 0}
      previous={visible[index - 1]?.type}
      placeholder={empty ? placeholder ?? (slashes ? labels.placeholder : labels.placeholderPlain) : focused === block.id && block.type !== "paragraph" ? labels.blocks[block.type] : undefined}
      forced={core.forced && (core.forced.key === block.id || core.forced.key.startsWith(`${block.id}/`)) ? core.forced : undefined}
      resync={core.resync && (core.resync.key === block.id || core.resync.key.startsWith(`${block.id}/`)) ? core.resync : undefined}
      found={find.found.get(block.id)}
      selecting={selecting}
      selected={selecting && picked.includes(block.id)}
      frame={frames?.get(block.id)}
      shared={shared}
    />
  ));
  // In a document without a frame, lines stay a readable length on a wide screen.
  const column = <HeadingsContext.Provider value={headings}><View ref={columnRef} style={framed ? undefined : { width: "100%", maxWidth: EDITOR.measure, alignSelf: "center" }}>{rows}</View></HeadingsContext.Provider>;

  return (
    <View
      testID={testID}
      accessibilityLabel={field.accessibilityProps.accessibilityLabel ?? labels.editor}
      accessibilityHint={field.accessibilityProps.accessibilityHint}
      {...({ onKeyDown: run } as object)}
      style={[
        framed ? [fieldFrameStyle(theme, { disabled: field.disabled, readOnly: field.readOnly, status: field.invalid ? "error" : undefined, radius: theme.radius.textarea }), { padding: theme.space[3], minHeight: theme.size.md * 2 }] : null,
        field.disabled ? { opacity: theme.opacity.disabled } : null,
        style,
      ]}
    >
      {placement === "top" ? framed ? <CornerInside outer={theme.radius.textarea} gap={theme.space[3]}>{bar}</CornerInside> : bar : null}
      {find.open ? <FindBar find={find} labels={labels} editable={editable} /> : null}
      {scroll ? (
        <ScrollView ref={innerScroll} keyboardShouldPersistTaps="handled" keyboardDismissMode={WEB ? "none" : "interactive"} nestedScrollEnabled style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: inset }}>
          {column}
        </ScrollView>
      ) : column}
      {statusBar ? <StatusBar value={value} maxLength={maxLength} labels={labels.status} /> : null}
      {placement === "keyboard" ? bar : null}
    </View>
  );
}
