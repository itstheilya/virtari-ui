import IconAlignCenter from "@tabler/icons-react-native/IconAlignCenter";
import IconAlignJustified from "@tabler/icons-react-native/IconAlignJustified";
import IconAlignLeft from "@tabler/icons-react-native/IconAlignLeft";
import IconAlignRight from "@tabler/icons-react-native/IconAlignRight";
import IconAt from "@tabler/icons-react-native/IconAt";
import IconBlockquote from "@tabler/icons-react-native/IconBlockquote";
import IconBold from "@tabler/icons-react-native/IconBold";
import IconClearFormatting from "@tabler/icons-react-native/IconClearFormatting";
import IconCode from "@tabler/icons-react-native/IconCode";
import IconH1 from "@tabler/icons-react-native/IconH1";
import IconH2 from "@tabler/icons-react-native/IconH2";
import IconH3 from "@tabler/icons-react-native/IconH3";
import IconH4 from "@tabler/icons-react-native/IconH4";
import IconH5 from "@tabler/icons-react-native/IconH5";
import IconH6 from "@tabler/icons-react-native/IconH6";
import IconHash from "@tabler/icons-react-native/IconHash";
import IconHeading from "@tabler/icons-react-native/IconHeading";
import IconHighlight from "@tabler/icons-react-native/IconHighlight";
import IconItalic from "@tabler/icons-react-native/IconItalic";
import IconLink from "@tabler/icons-react-native/IconLink";
import IconList from "@tabler/icons-react-native/IconList";
import IconListCheck from "@tabler/icons-react-native/IconListCheck";
import IconListNumbers from "@tabler/icons-react-native/IconListNumbers";
import IconPhoto from "@tabler/icons-react-native/IconPhoto";
import IconPilcrow from "@tabler/icons-react-native/IconPilcrow";
import IconSourceCode from "@tabler/icons-react-native/IconSourceCode";
import IconStrikethrough from "@tabler/icons-react-native/IconStrikethrough";
import IconTextColor from "@tabler/icons-react-native/IconTextColor";
import IconTextSize from "@tabler/icons-react-native/IconTextSize";
import IconUnderline from "@tabler/icons-react-native/IconUnderline";
import type { Theme } from "@virtari-packages/native-core";
import { ToolbarChoicePanel, ToolbarColorPanel, type ToolbarGroup, type ToolbarItem } from "@virtari-packages/native-editor-toolbar";
import type { IconComponent } from "@virtari-packages/native-icons";
import { highlightSwatches, swatchOf, textSwatches } from "./colors";
import type { EnrichedTextInputInstance, OnChangeStateEvent } from "./engine";
import { fill, type RichEditorLabels } from "./labels";
import { richFontSizes } from "./RichEditor.tokens";

export type RichEditorTool =
  | "bold" | "italic" | "underline" | "strike" | "code"
  | "heading" | "quote" | "codeBlock"
  | "bulletList" | "orderedList" | "checkList"
  | "align" | "textColor" | "highlight" | "fontSize"
  | "link" | "image" | "mention" | "clear";

export type RichHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

/** Every tool, in the order and groups the bar shows them. */
export const RICH_EDITOR_TOOLS: RichEditorTool[] = [
  "bold", "italic", "underline", "strike", "code",
  "heading", "quote", "codeBlock",
  "bulletList", "orderedList", "checkList",
  "align", "textColor", "highlight", "fontSize",
  "link", "image", "mention", "clear",
];

const GROUPS: Array<{ key: string; tools: RichEditorTool[] }> = [
  { key: "inline", tools: ["bold", "italic", "underline", "strike", "code"] },
  { key: "block", tools: ["heading", "quote", "codeBlock"] },
  { key: "list", tools: ["bulletList", "orderedList", "checkList"] },
  { key: "style", tools: ["align", "textColor", "highlight", "fontSize"] },
  { key: "insert", tools: ["link", "image", "mention"] },
  { key: "clear", tools: ["clear"] },
];

type Flag = Exclude<keyof OnChangeStateEvent, "alignment" | "customStyle">;
type Toggle = { state: Flag; icon: IconComponent; run: (engine: EnrichedTextInputInstance) => void };
const TOGGLES: Partial<Record<RichEditorTool, Toggle>> = {
  bold: { state: "bold", icon: IconBold, run: (e) => e.toggleBold() },
  italic: { state: "italic", icon: IconItalic, run: (e) => e.toggleItalic() },
  underline: { state: "underline", icon: IconUnderline, run: (e) => e.toggleUnderline() },
  strike: { state: "strikeThrough", icon: IconStrikethrough, run: (e) => e.toggleStrikeThrough() },
  code: { state: "inlineCode", icon: IconCode, run: (e) => e.toggleInlineCode() },
  quote: { state: "blockQuote", icon: IconBlockquote, run: (e) => e.toggleBlockQuote() },
  codeBlock: { state: "codeBlock", icon: IconSourceCode, run: (e) => e.toggleCodeBlock() },
  bulletList: { state: "unorderedList", icon: IconList, run: (e) => e.toggleUnorderedList() },
  orderedList: { state: "orderedList", icon: IconListNumbers, run: (e) => e.toggleOrderedList() },
  checkList: { state: "checkboxList", icon: IconListCheck, run: (e) => e.toggleCheckboxList(false) },
};

const HEADINGS = [
  { level: 1, state: "h1", icon: IconH1, run: (e: EnrichedTextInputInstance) => e.toggleH1() },
  { level: 2, state: "h2", icon: IconH2, run: (e: EnrichedTextInputInstance) => e.toggleH2() },
  { level: 3, state: "h3", icon: IconH3, run: (e: EnrichedTextInputInstance) => e.toggleH3() },
  { level: 4, state: "h4", icon: IconH4, run: (e: EnrichedTextInputInstance) => e.toggleH4() },
  { level: 5, state: "h5", icon: IconH5, run: (e: EnrichedTextInputInstance) => e.toggleH5() },
  { level: 6, state: "h6", icon: IconH6, run: (e: EnrichedTextInputInstance) => e.toggleH6() },
] as const;

const ALIGNMENTS = [
  { key: "left", icon: IconAlignLeft, label: "alignLeft" },
  { key: "center", icon: IconAlignCenter, label: "alignCenter" },
  { key: "right", icon: IconAlignRight, label: "alignRight" },
  { key: "justify", icon: IconAlignJustified, label: "alignJustify" },
] as const;

/** Removes the character formats the engine reports at the selection. Paragraph kinds stay. */
export function clearFormatting(engine: EnrichedTextInputInstance, state: OnChangeStateEvent | null): void {
  for (const name of ["bold", "italic", "underline", "strike", "code"] as const) {
    const toggle = TOGGLES[name]!;
    if (state?.[toggle.state].isActive && !state[toggle.state].isBlocking) toggle.run(engine);
  }
  engine.setStyle({ foregroundColor: null, backgroundColor: null, fontSize: null, fontFamily: null });
}

export interface ToolContext {
  theme: Theme;
  labels: RichEditorLabels;
  tools: RichEditorTool[];
  headingLevels: RichHeadingLevel[];
  /** Null until the engine has reported once. */
  state: OnChangeStateEvent | null;
  disabled: boolean;
  /** Signs that start a mention, in the order of `mentions`. */
  indicators: string[];
  /** Runs a command on the engine and notes that the document changed. */
  run: (command: (engine: EnrichedTextInputInstance) => void) => void;
  onLink: () => void;
  /** Left out when the app gave no `onRequestImage`. */
  onImage?: () => void;
}

/** The groups for `EditorToolbar`, with what the engine blocks at the caret shown disabled. */
export function buildTools({ theme, labels, tools, headingLevels, state, disabled, indicators, run, onLink, onImage }: ToolContext): ToolbarGroup[] {
  const blocked = (flag: Flag) => disabled || Boolean(state?.[flag].isBlocking);
  const item = (tool: RichEditorTool): ToolbarItem[] => {
    const toggle = TOGGLES[tool];
    if (toggle) {
      return [{ type: "action", key: tool, label: labels[tool as "bold"], icon: toggle.icon, selected: Boolean(state?.[toggle.state].isActive), disabled: blocked(toggle.state), onPress: () => run(toggle.run) }];
    }
    switch (tool) {
      case "heading": {
        const levels = HEADINGS.filter((heading) => headingLevels.includes(heading.level));
        if (!levels.length) return [];
        const active = levels.find((heading) => state?.[heading.state].isActive);
        return [{
          type: "menu", key: tool, label: labels.heading, icon: active?.icon ?? IconHeading, selected: Boolean(active), disabled: disabled || levels.every((heading) => state?.[heading.state].isBlocking),
          panel: (close) => (
            <ToolbarChoicePanel
              label={labels.heading}
              layout="grid"
              options={[
                { key: "paragraph", label: labels.paragraph, icon: IconPilcrow, selected: !active },
                ...levels.map((heading) => ({ key: heading.state, label: fill(labels.headingLevel, { level: heading.level }), icon: heading.icon, selected: heading === active, disabled: Boolean(state?.[heading.state].isBlocking) })),
              ]}
              onSelect={(key) => {
                const next = levels.find((heading) => heading.state === key);
                // Toggling the active heading off is how the engine returns to a paragraph.
                if (next !== active) run((next ?? active)!.run);
                close();
              }}
            />
          ),
        }];
      }
      case "align": {
        const current = ALIGNMENTS.find((alignment) => alignment.key === state?.alignment);
        return [{
          type: "menu", key: tool, label: labels.align, icon: current?.icon ?? IconAlignLeft, selected: Boolean(current), disabled,
          panel: (close) => (
            <ToolbarChoicePanel
              label={labels.align}
              layout="row"
              options={ALIGNMENTS.map((alignment) => ({ key: alignment.key, label: labels[alignment.label], icon: alignment.icon, selected: alignment === current }))}
              // Choosing the current one again returns to the direction of the text.
              onSelect={(key) => { run((engine) => engine.setTextAlignment(key === current?.key ? "auto" : (key as "left"))); close(); }}
            />
          ),
        }];
      }
      case "textColor":
      case "highlight": {
        const text = tool === "textColor";
        const swatches = text ? textSwatches(theme) : highlightSwatches(theme);
        const current = swatchOf(swatches, text ? state?.customStyle.foregroundColor : state?.customStyle.backgroundColor);
        return [{
          type: "menu", key: tool, label: labels[tool], icon: text ? IconTextColor : IconHighlight, selected: Boolean(current), swatch: current?.value, disabled,
          panel: (close) => (
            <ToolbarColorPanel
              label={labels[tool]}
              clearLabel={labels.noColor}
              swatches={swatches.map((swatch) => ({ key: swatch.key, label: labels.colors[swatch.key], value: swatch.value }))}
              value={current?.value}
              onSelect={(value) => { run((engine) => engine.setStyle(text ? { foregroundColor: value } : { backgroundColor: value })); close(); }}
            />
          ),
        }];
      }
      case "fontSize": {
        const sizes = richFontSizes(theme);
        const size = state?.customStyle.fontSize ?? 0;
        const current = sizes.find((entry) => (entry.size ?? 0) === size) ?? (size ? undefined : sizes.find((entry) => entry.size === null));
        return [{
          type: "menu", key: tool, label: labels.fontSize, icon: IconTextSize, selected: size > 0, disabled,
          panel: (close) => (
            <ToolbarChoicePanel
              label={labels.fontSize}
              layout="list"
              options={sizes.map((entry) => ({ key: entry.key, label: labels.fontSizes[entry.key as "sm"], selected: entry === current }))}
              onSelect={(key) => { run((engine) => engine.setStyle({ fontSize: sizes.find((entry) => entry.key === key)?.size ?? null })); close(); }}
            />
          ),
        }];
      }
      case "link":
        return [{ type: "action", key: tool, label: labels.link, icon: IconLink, selected: Boolean(state?.link.isActive), disabled: blocked("link"), onPress: onLink }];
      case "image":
        return onImage ? [{ type: "action", key: tool, label: labels.image, icon: IconPhoto, disabled: blocked("image"), onPress: onImage }] : [];
      case "mention":
        return indicators.map((indicator) => ({
          type: "action" as const, key: `mention:${indicator}`, label: fill(labels.mention, { indicator }), icon: indicator === "#" ? IconHash : IconAt, disabled: blocked("mention"),
          onPress: () => run((engine) => engine.startMention(indicator)),
        }));
      case "clear":
        return [{ type: "action", key: tool, label: labels.clear, icon: IconClearFormatting, disabled, onPress: () => run((engine) => clearFormatting(engine, state)) }];
      default:
        return [];
    }
  };
  return GROUPS
    .map((group) => ({ key: group.key, items: group.tools.filter((tool) => tools.includes(tool)).flatMap(item) }))
    .filter((group) => group.items.length > 0);
}
