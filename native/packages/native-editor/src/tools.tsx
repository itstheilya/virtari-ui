import IconArrowBackUp from "@tabler/icons-react-native/IconArrowBackUp";
import IconArrowDown from "@tabler/icons-react-native/IconArrowDown";
import IconArrowForwardUp from "@tabler/icons-react-native/IconArrowForwardUp";
import IconArrowUp from "@tabler/icons-react-native/IconArrowUp";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconCopy from "@tabler/icons-react-native/IconCopy";
import IconCopyPlus from "@tabler/icons-react-native/IconCopyPlus";
import IconHighlight from "@tabler/icons-react-native/IconHighlight";
import IconIndentDecrease from "@tabler/icons-react-native/IconIndentDecrease";
import IconIndentIncrease from "@tabler/icons-react-native/IconIndentIncrease";
import IconLink from "@tabler/icons-react-native/IconLink";
import IconMessagePlus from "@tabler/icons-react-native/IconMessagePlus";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import IconSquareCheck from "@tabler/icons-react-native/IconSquareCheck";
import IconTableOptions from "@tabler/icons-react-native/IconTableOptions";
import IconTextColor from "@tabler/icons-react-native/IconTextColor";
import IconTrash from "@tabler/icons-react-native/IconTrash";
import type { Theme } from "@virtari-packages/native-core";
import { ToolbarChoicePanel, ToolbarColorPanel, type ToolbarChoice, type ToolbarGroup, type ToolbarItem } from "@virtari-packages/native-editor-toolbar";
import { COLOR_KEYS, highlightColor, textColor } from "./colors";
import { BLOCK_ICONS, MARK_ICONS, alignIcon } from "./icons";
import type { EditorLabels } from "./labels";
import { TOGGLE_MARKS, isTextBlock, tableActionBlocked, type EditorUnit } from "@virtari-packages/native-editor-document";
import type { EditorBlockRenderer } from "./row-types";
import type { EditorAlignment, EditorBlockType, EditorSelection, EditorTableAction, EditorToggleMark, EditorTyping } from "@virtari-packages/native-editor-document";
import type { EditorActions } from "./useActions";

/** A feature of the formatting bar. Leave one out and its button, its shortcut and what it makes when pasted are gone. */
export type EditorTool =
  | "blocks" | "bold" | "italic" | "underline" | "strike" | "code" | "sub" | "sup" | "link" | "color" | "highlight" | "align" | "indent" | "comment" | "history" | "find" | "select";

export const ALL_TOOLS: EditorTool[] = ["blocks", "bold", "italic", "underline", "strike", "code", "sub", "sup", "link", "color", "highlight", "align", "indent", "comment", "history", "find", "select"];

const ALIGNS: Array<Exclude<EditorAlignment, "left" | "right">> = ["start", "center", "end", "justify"];
const TABLE_ACTIONS: EditorTableAction[] = ["rowAbove", "rowBelow", "columnBefore", "columnAfter", "rowUp", "rowDown", "columnBack", "columnForward", "mergeRight", "mergeDown", "split", "removeRow", "removeColumn", "header"];
/** Built-in blocks an app may draw itself. Such an entry of `renderBlock` is not a kind of embed, so it is not listed as one. */
const OWN_DRAWN = ["video", "file", "math", "toc", "tabs", "steps", "carousel"];
const SCRIPTS = ["sub", "sup"] as const;

export interface ToolsState {
  theme: Theme;
  rtl: boolean;
  labels: EditorLabels;
  tools: readonly EditorTool[];
  /** Block types offered, in order. */
  blockTypes: readonly EditorBlockType[];
  renderBlock?: Record<string, EditorBlockRenderer>;
  current: EditorUnit | null;
  selection: EditorSelection;
  active: Partial<Record<EditorToggleMark | "link", boolean>> & { color?: string; highlight?: string };
  typing: EditorTyping;
  steps: { undo: boolean; redo: boolean };
  comments: boolean;
  actions: EditorActions;
  onUndo: () => void;
  onRedo: () => void;
  onFind: () => void;
}

/** The entries of the block list: built-in kinds, then the app's own. */
export function blockChoices({ blockTypes, renderBlock, labels }: Pick<ToolsState, "blockTypes" | "renderBlock" | "labels">, current?: EditorBlockType): ToolbarChoice[] {
  return [
    ...blockTypes.filter((type) => type !== "embed" && type !== "file").map((type) => ({ key: type, label: labels.blocks[type], icon: BLOCK_ICONS[type], selected: type === current })),
    ...Object.entries(renderBlock ?? {}).filter(([kind, renderer]) => renderer.label && !OWN_DRAWN.includes(kind)).map(([kind, renderer]) => ({ key: `embed:${kind}`, label: renderer.label!, icon: renderer.icon ?? BLOCK_ICONS.embed })),
  ];
}

/** Runs a choice of the block list. */
export function chooseBlock(actions: EditorActions, key: string, picked = false): void {
  if (key.startsWith("embed:")) actions.turnInto("embed", key.slice(6));
  else if (picked) actions.pickedTurnInto(key as EditorBlockType);
  else actions.turnInto(key as EditorBlockType);
}

/** The groups of the bar for what the caret is in: block selection, a table cell, or text. */
export function editorTools(state: ToolsState): ToolbarGroup[] {
  const { theme, rtl, labels, tools, blockTypes, renderBlock, current, selection, active, steps, comments, actions, onUndo, onRedo, onFind } = state;
  const { picked } = actions;
  {
    const has = (tool: EditorTool) => tools.includes(tool);
    if (picked) {
      const none = !picked.length;
      const textTypes = blockTypes.filter((type) => !["divider", "image", "table", "embed", ...OWN_DRAWN].includes(type));
      return [
        { key: "move", items: [
          { type: "action", key: "up", label: labels.moveUp, icon: IconArrowUp, disabled: none, onPress: () => actions.pickedMove(-1) },
          { type: "action", key: "down", label: labels.moveDown, icon: IconArrowDown, disabled: none, onPress: () => actions.pickedMove(1) },
        ] },
        { key: "picked", label: labels.selected.replace("{count}", String(picked.length)), items: [
          { type: "menu", key: "turn", label: labels.turnInto, icon: BLOCK_ICONS.paragraph, disabled: none || textTypes.length < 2, panel: (close) => <ToolbarChoicePanel label={labels.turnInto} options={blockChoices({ blockTypes: textTypes, labels })} onSelect={(key) => { chooseBlock(actions, key, true); close(); }} /> },
          { type: "action", key: "duplicate", label: labels.duplicate, icon: IconCopyPlus, disabled: none, onPress: () => actions.pickedDuplicate() },
          { type: "action", key: "copy", label: labels.copy, icon: IconCopy, disabled: none, onPress: () => actions.pickedCopy() },
          { type: "action", key: "delete", label: labels.delete, icon: IconTrash, disabled: none, onPress: () => actions.pickedRemove() },
        ] },
        { key: "done", items: [{ type: "action", key: "done", label: labels.finish, icon: IconCheck, onPress: () => actions.setPicked(null) }] },
      ] satisfies ToolbarGroup[];
    }

    const block = current?.block;
    const inner = Boolean(current?.cell || current?.item);
    const marks = current !== null && (inner || (isTextBlock(block!) && block!.type !== "code"));
    const ranged = selection.start !== selection.end;
    const groups: ToolbarGroup[] = [];
    const choices = blockChoices({ blockTypes, renderBlock, labels }, block?.type);
    if (has("blocks") && choices.length > 1) {
      groups.push({ key: "blocks", items: [{
        type: "menu", key: "blocks", label: labels.turnInto, icon: block && !inner ? BLOCK_ICONS[block.type] : IconPlus, disabled: !current,
        panel: (close) => <ToolbarChoicePanel label={labels.turnInto} options={choices} onSelect={(key) => { chooseBlock(actions, key); close(); }} />,
      }] });
    }

    const text: ToolbarItem[] = TOGGLE_MARKS.filter((type) => has(type) && type !== "sub" && type !== "sup").map((type) => ({ type: "action", key: type, label: labels.marks[type], icon: MARK_ICONS[type], selected: Boolean(active[type]), disabled: !marks, onPress: () => actions.mark(type) }));
    // Raised and lowered text share one button, so the bar stays short.
    const scripts = SCRIPTS.filter(has);
    if (scripts.length) {
      const on = scripts.find((type) => active[type]);
      text.push({
        type: "menu", key: "script", label: labels.script, icon: MARK_ICONS[on ?? "sup"], selected: Boolean(on), disabled: !marks,
        panel: (close) => (
          <ToolbarChoicePanel
            layout="row" label={labels.script} options={scripts.map((type) => ({ key: type, label: labels.marks[type], icon: MARK_ICONS[type], selected: Boolean(active[type]) }))}
            // One or the other: text cannot be both.
            onSelect={(key) => { for (const type of scripts) if (type !== key && active[type]) actions.mark(type); actions.mark(key as EditorToggleMark); close(); }}
          />
        ),
      });
    }
    if (has("link")) text.push({ type: "action", key: "link", label: labels.marks.link, icon: IconLink, selected: Boolean(active.link), disabled: !marks || !(active.link || ranged), onPress: () => actions.linkOpen() });
    for (const kind of ["color", "highlight"] as const) {
      if (!has(kind)) continue;
      const resolve = kind === "color" ? textColor : highlightColor;
      text.push({
        type: "menu", key: kind, label: labels.marks[kind], icon: kind === "color" ? IconTextColor : IconHighlight, selected: Boolean(active[kind]), swatch: resolve(theme, active[kind]), disabled: !marks,
        panel: (close) => (
          <ToolbarColorPanel
            label={labels.marks[kind]}
            clearLabel={labels.noColor}
            swatches={COLOR_KEYS.map((key) => ({ key, label: labels.colors[key], value: resolve(theme, key)! }))}
            value={resolve(theme, active[kind])}
            onSelect={(value) => { actions.color(kind, value === null ? null : COLOR_KEYS.find((key) => resolve(theme, key) === value) ?? value); close(); }}
          />
        ),
      });
    }
    if (text.length) groups.push({ key: "text", items: text });

    const layout: ToolbarItem[] = [];
    if (has("align")) {
      const now = block?.align ?? "start";
      layout.push({
        type: "menu", key: "align", label: labels.alignment, icon: alignIcon(now, rtl), selected: now !== "start", disabled: !block || inner || !isTextBlock(block) || block.type === "code",
        panel: (close) => <ToolbarChoicePanel layout="row" label={labels.alignment} options={ALIGNS.map((key) => ({ key, label: labels.align[key], icon: alignIcon(key, rtl), selected: key === now }))} onSelect={(key) => { actions.align(key as EditorAlignment); close(); }} />,
      });
    }
    if (has("indent")) {
      layout.push(
        { type: "action", key: "outdent", label: labels.outdent, icon: rtl ? IconIndentIncrease : IconIndentDecrease, disabled: !block || inner || !(block.indent ?? 0), onPress: () => actions.indent(-1) },
        { type: "action", key: "indent", label: labels.indent, icon: rtl ? IconIndentDecrease : IconIndentIncrease, disabled: !block || inner, onPress: () => actions.indent(1) },
      );
    }
    if (layout.length) groups.push({ key: "layout", items: layout });

    if (current?.cell && block?.table) {
      const { row, column } = current.cell, grid = block.table;
      // Also what would cut a merged cell in two.
      const off = Object.fromEntries(TABLE_ACTIONS.map((key) => [key, tableActionBlocked(grid, key, row, column)])) as Partial<Record<EditorTableAction, boolean>>;
      groups.push({ key: "table", items: [{
        type: "menu", key: "table", label: labels.table.tools, icon: IconTableOptions,
        panel: (close) => (
          <ToolbarChoicePanel
            layout="list"
            label={labels.table.tools}
            options={[...TABLE_ACTIONS.map((key) => ({ key, label: labels.table[key], disabled: off[key], selected: key === "header" ? Boolean(block.table!.header) : undefined })), { key: "remove", label: labels.table.remove }]}
            onSelect={(key) => { actions.table(key as EditorTableAction | "remove"); close(); }}
          />
        ),
      }] });
    }

    const extra: ToolbarItem[] = [];
    if (has("comment") && comments) extra.push({ type: "action", key: "comment", label: labels.comment.add, icon: IconMessagePlus, disabled: !marks || !ranged, onPress: () => actions.commentOpen() });
    if (has("find")) extra.push({ type: "action", key: "find", label: labels.find.open, icon: IconSearch, onPress: () => onFind() });
    if (has("select")) extra.push({ type: "action", key: "select", label: labels.selectBlocks, icon: IconSquareCheck, onPress: () => actions.setPicked(block ? [block.id] : []) });
    if (extra.length) groups.push({ key: "extra", items: extra });

    if (has("history")) {
      groups.push({ key: "history", items: [
        { type: "action", key: "undo", label: labels.undo, icon: IconArrowBackUp, disabled: !steps.undo, onPress: () => onUndo() },
        { type: "action", key: "redo", label: labels.redo, icon: IconArrowForwardUp, disabled: !steps.redo, onPress: () => onRedo() },
      ] });
    }
    return groups;
  }
}
