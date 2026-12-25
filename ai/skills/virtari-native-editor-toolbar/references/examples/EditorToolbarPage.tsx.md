# Original documentation page

Source ID: `native/apps/example/src/pages/EditorToolbarPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { useState } from "react";
import { View } from "react-native";
import IconAlignCenter from "@tabler/icons-react-native/IconAlignCenter";
import IconAlignJustified from "@tabler/icons-react-native/IconAlignJustified";
import IconAlignLeft from "@tabler/icons-react-native/IconAlignLeft";
import IconAlignRight from "@tabler/icons-react-native/IconAlignRight";
import IconArrowBackUp from "@tabler/icons-react-native/IconArrowBackUp";
import IconArrowForwardUp from "@tabler/icons-react-native/IconArrowForwardUp";
import IconAt from "@tabler/icons-react-native/IconAt";
import IconBlockquote from "@tabler/icons-react-native/IconBlockquote";
import IconBold from "@tabler/icons-react-native/IconBold";
import IconCode from "@tabler/icons-react-native/IconCode";
import IconH1 from "@tabler/icons-react-native/IconH1";
import IconH2 from "@tabler/icons-react-native/IconH2";
import IconHighlight from "@tabler/icons-react-native/IconHighlight";
import IconItalic from "@tabler/icons-react-native/IconItalic";
import IconLink from "@tabler/icons-react-native/IconLink";
import IconList from "@tabler/icons-react-native/IconList";
import IconListCheck from "@tabler/icons-react-native/IconListCheck";
import IconListNumbers from "@tabler/icons-react-native/IconListNumbers";
import IconPilcrow from "@tabler/icons-react-native/IconPilcrow";
import IconStrikethrough from "@tabler/icons-react-native/IconStrikethrough";
import IconTable from "@tabler/icons-react-native/IconTable";
import IconTextColor from "@tabler/icons-react-native/IconTextColor";
import IconTextSize from "@tabler/icons-react-native/IconTextSize";
import IconUnderline from "@tabler/icons-react-native/IconUnderline";
import { Button } from "@virtari-packages/native-button";
import { useTheme } from "@virtari-packages/native-core";
import {
  EditorToolbar, ToolbarChoicePanel, ToolbarColorPanel, ToolbarLinkEntry,
  type ToolbarGroup, type ToolbarSuggestion,
} from "@virtari-packages/native-editor-toolbar";
import type { IconComponent } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { Demo, DemoRow } from "../Demo";

const BLOCKS: Array<{ key: string; label: string; icon: IconComponent }> = [
  { key: "paragraph", label: "Text", icon: IconPilcrow },
  { key: "h1", label: "Heading 1", icon: IconH1 },
  { key: "h2", label: "Heading 2", icon: IconH2 },
  { key: "bullet", label: "Bulleted list", icon: IconList },
  { key: "number", label: "Numbered list", icon: IconListNumbers },
  { key: "check", label: "To-do", icon: IconListCheck },
  { key: "quote", label: "Quote", icon: IconBlockquote },
  { key: "table", label: "Table", icon: IconTable },
];
const ALIGN: Array<{ key: string; label: string; icon: IconComponent }> = [
  { key: "start", label: "Align start", icon: IconAlignLeft },
  { key: "center", label: "Center", icon: IconAlignCenter },
  { key: "end", label: "Align end", icon: IconAlignRight },
  { key: "justify", label: "Justify", icon: IconAlignJustified },
];
const SIZES = [
  { key: "small", label: "Small", description: "Captions and notes" },
  { key: "normal", label: "Normal", description: "Body text" },
  { key: "large", label: "Large", description: "A lead paragraph" },
];
const PEOPLE: ToolbarSuggestion[] = [
  { key: "ada", label: "Ada Lovelace", description: "Engineering", icon: IconAt },
  { key: "grace", label: "Grace Hopper", description: "Compilers", icon: IconAt },
  { key: "alan", label: "Alan Turing", description: "Research", icon: IconAt },
  { key: "katherine", label: "Katherine Johnson", description: "Flight dynamics", icon: IconAt },
  { key: "margaret", label: "Margaret Hamilton", description: "Software", icon: IconAt },
];
type Mark = "bold" | "italic" | "underline" | "strike" | "code";
const MARKS: Array<{ key: Mark; label: string; icon: IconComponent }> = [
  { key: "bold", label: "Bold", icon: IconBold },
  { key: "italic", label: "Italic", icon: IconItalic },
  { key: "underline", label: "Underline", icon: IconUnderline },
  { key: "strike", label: "Strikethrough", icon: IconStrikethrough },
  { key: "code", label: "Inline code", icon: IconCode },
];

export function EditorToolbarPage() {
  const theme = useTheme();
  const [marks, setMarks] = useState<Record<Mark, boolean>>({ bold: true, italic: false, underline: false, strike: false, code: false });
  const [block, setBlock] = useState("paragraph");
  const [align, setAlign] = useState("start");
  const [size, setSize] = useState("normal");
  const [ink, setInk] = useState<string | null>(null);
  const [marker, setMarker] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [linking, setLinking] = useState(false);
  const [list, setList] = useState<"people" | "none" | null>(null);
  const [said, setSaid] = useState("Nothing pressed yet");

  // The demo reads its swatches from the theme, as an editor would from its own palette.
  const colors = [
    { key: "primary", label: "Blue", value: theme.color.primarySolid },
    { key: "success", label: "Green", value: theme.color.successSolid },
    { key: "warning", label: "Amber", value: theme.color.warningSolid },
    { key: "danger", label: "Red", value: theme.color.dangerSolid },
    { key: "info", label: "Cyan", value: theme.color.infoSolid },
    { key: "accent", label: "Violet", value: theme.color.accentSolid },
    { key: "muted", label: "Gray", value: theme.color.textMuted },
  ];
  const highlights = [
    { key: "primary", label: "Blue", value: theme.color.primaryBg },
    { key: "success", label: "Green", value: theme.color.successBg },
    { key: "warning", label: "Amber", value: theme.color.warningBg },
    { key: "danger", label: "Red", value: theme.color.dangerBg },
  ];

  const groups: ToolbarGroup[] = [
    {
      key: "history", label: "History",
      items: [
        { type: "action", key: "undo", label: "Undo", icon: IconArrowBackUp, onPress: () => setSaid("Undo") },
        { type: "action", key: "redo", label: "Redo", icon: IconArrowForwardUp, disabled: true, onPress: () => setSaid("Redo") },
      ],
    },
    {
      key: "block", label: "Block",
      items: [
        {
          type: "menu", key: "blocks", label: "Block type", icon: BLOCKS.find((entry) => entry.key === block)?.icon ?? IconPilcrow,
          panel: (close) => <ToolbarChoicePanel label="Block type" options={BLOCKS.map((entry) => ({ ...entry, selected: entry.key === block }))} onSelect={(key) => { setBlock(key); close(); }} />,
        },
        {
          type: "menu", key: "size", label: "Text size", icon: IconTextSize,
          panel: (close) => <ToolbarChoicePanel layout="list" label="Text size" options={SIZES.map((entry) => ({ ...entry, selected: entry.key === size }))} onSelect={(key) => { setSize(key); close(); }} />,
        },
        {
          type: "menu", key: "align", label: "Alignment", icon: ALIGN.find((entry) => entry.key === align)?.icon ?? IconAlignLeft,
          panel: () => <ToolbarChoicePanel layout="row" label="Alignment" options={ALIGN.map((entry) => ({ ...entry, selected: entry.key === align }))} onSelect={setAlign} />,
        },
      ],
    },
    {
      key: "marks", label: "Text style",
      items: MARKS.map((mark) => ({
        type: "action" as const, key: mark.key, label: mark.label, icon: mark.icon, selected: marks[mark.key],
        onPress: () => setMarks((now) => ({ ...now, [mark.key]: !now[mark.key] })),
      })),
    },
    {
      key: "color", label: "Color",
      items: [
        {
          type: "menu", key: "ink", label: "Text color", icon: IconTextColor, swatch: ink ?? undefined, selected: ink !== null,
          panel: (close) => <ToolbarColorPanel label="Text color" swatches={colors} value={ink ?? undefined} onSelect={(value) => { setInk(value); close(); }} />,
        },
        {
          type: "menu", key: "marker", label: "Highlight", icon: IconHighlight, swatch: marker ?? undefined, selected: marker !== null,
          panel: (close) => <ToolbarColorPanel label="Highlight" clearLabel="No highlight" swatches={highlights} value={marker ?? undefined} onSelect={(value) => { setMarker(value); close(); }} />,
        },
      ],
    },
    {
      key: "insert", label: "Insert",
      items: [{ type: "action", key: "link", label: "Link", icon: IconLink, selected: link !== null, onPress: () => setLinking(true) }],
    },
  ];

  return (
    <>
      <Demo title="Top placement" description="Drawn in place above the document. A wide bar wraps its groups; a narrow one scrolls and shows a button at the end of the row. A tool with a panel keeps the panel open until a choice is made.">
        <EditorToolbar
          open
          placement="top"
          groups={groups}
          suggestions={list === "people" ? PEOPLE : list === "none" ? [] : null}
          suggestionsLabel="People"
          suggestionsEmpty="No one by that name"
          onSuggestion={(key) => { setSaid(`Mentioned ${PEOPLE.find((person) => person.key === key)?.label}`); setList(null); }}
          entry={linking ? (
            <ToolbarLinkEntry
              href={link ?? ""}
              existing={link !== null}
              onApply={(href) => { setLink(href); setLinking(false); setSaid(`Linked to ${href}`); }}
              onRemove={() => { setLink(null); setLinking(false); setSaid("Link removed"); }}
              onCancel={() => setLinking(false)}
            />
          ) : undefined}
        />
        <Text size="2" tone="muted">{`${said}. Block: ${block}, size: ${size}, alignment: ${align}.`}</Text>
        <DemoRow>
          <Button size="sm" variant="soft" onPress={() => setList(list === "people" ? null : "people")}>Mention</Button>
          <Button size="sm" variant="soft" onPress={() => setList(list === "none" ? null : "none")}>No match</Button>
          <Button size="sm" variant="ghost" onPress={() => setLinking(!linking)}>Link row</Button>
        </DemoRow>
      </Demo>

      <Demo title="Link with its words" description="With text, the row has a second field. The fields sit side by side when the bar is wide enough.">
        <EditorToolbar
          open
          placement="top"
          groups={[]}
          entry={<ToolbarLinkEntry href="example.com/plan" text="release plan" existing onApply={(href, text) => setSaid(`Linked ${text} to ${href}`)} onRemove={() => setSaid("Link removed")} onCancel={() => setSaid("Cancelled")} />}
        />
      </Demo>

      <Demo title="Panels by themselves" description="The same panels work in a sheet or a popover of your own.">
        <View style={{ gap: theme.spacing.stackGap }}>
          <ToolbarColorPanel label="Text color" swatches={colors} value={ink ?? undefined} onSelect={setInk} />
          <ToolbarChoicePanel layout="row" label="Alignment" options={ALIGN.map((entry) => ({ ...entry, selected: entry.key === align }))} onSelect={setAlign} />
        </View>
      </Demo>
    </>
  );
}

```
