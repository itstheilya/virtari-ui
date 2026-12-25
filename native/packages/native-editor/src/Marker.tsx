import { Text as RNText, View } from "react-native";
import IconAlertTriangle from "@tabler/icons-react-native/IconAlertTriangle";
import IconBulb from "@tabler/icons-react-native/IconBulb";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import IconInfoCircle from "@tabler/icons-react-native/IconInfoCircle";
import IconNote from "@tabler/icons-react-native/IconNote";
import IconAlertOctagon from "@tabler/icons-react-native/IconAlertOctagon";
import { ContentStyleContext, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { EDITOR, calloutColors } from "./Editor.tokens";
import { ordinalLabel } from "./model";
import type { RowShared } from "./row-types";
import type { EditorBlock, EditorCalloutTone } from "./types";

const TONES: EditorCalloutTone[] = ["info", "success", "warning", "danger", "neutral"];
export const TONE_ICONS: Record<EditorCalloutTone, IconComponent> = { neutral: IconNote, info: IconInfoCircle, success: IconBulb, warning: IconAlertTriangle, danger: IconAlertOctagon };

/** What stands before a block's text: a bullet, a number, a checkbox, the bar of a quote, the arrow of a toggle or the sign of a callout. */
export function Marker({ block, ordinal, lineHeight, shared }: { block: EditorBlock; ordinal: number; lineHeight: number; shared: RowShared }) {
  const theme = useTheme();
  const { editable, labels, on, rtl } = shared;
  const box = { width: EDITOR.marker, height: lineHeight, alignItems: "center", justifyContent: "center" } as const;
  const level = block.indent ?? 0;
  if (block.type === "bullet") {
    // A disc, a ring, a square, then again: the level shows without counting the indent.
    const shape = level % 3, size = EDITOR.bullet;
    return (
      <View style={box} aria-hidden>
        <View style={{ width: size, height: size, borderRadius: shape === 2 ? 1 : size / 2, backgroundColor: shape === 1 ? "transparent" : theme.color.textMuted, borderWidth: shape === 1 ? 1.5 : 0, borderColor: theme.color.textMuted }} />
      </View>
    );
  }
  if (block.type === "number") {
    return (
      <View style={[box, { width: undefined, minWidth: EDITOR.marker, alignItems: "flex-end", paddingEnd: theme.space[1.5] }]}>
        <RNText style={[theme.type("base", "normal", "relaxed"), { color: theme.color.textMuted, fontVariant: ["tabular-nums"] }]}>{ordinalLabel(ordinal, level)}</RNText>
      </View>
    );
  }
  if (block.type === "check") {
    const checked = Boolean(block.checked);
    return (
      <View style={[box, { alignItems: "flex-start" }]}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={block.text || labels.done}
          accessibilityState={{ checked, disabled: !editable }}
          disabled={!editable}
          onPress={() => on.check(block.id)}
          scale="icon"
          radius={theme.radius.checkbox}
          style={{
            width: EDITOR.checkbox, height: EDITOR.checkbox, alignItems: "center", justifyContent: "center", borderWidth: 1.5,
            borderColor: checked ? theme.color.primarySolid : theme.color.borderInput, backgroundColor: checked ? theme.color.primarySolid : "transparent",
          }}
        >
          {checked ? <ContentStyleContext.Provider value={{ color: theme.color.onPrimary }}><Icon icon={IconCheck} size={14} stroke={3} /></ContentStyleContext.Provider> : null}
        </Pressable>
      </View>
    );
  }
  if (block.type === "toggle") {
    const open = !block.collapsed;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${open ? labels.collapse : labels.expand}: ${block.text || labels.blocks.toggle}`}
        accessibilityState={{ expanded: open }}
        onPress={() => on.fold(block.id)}
        scale="icon"
        radius={theme.radius.control}
        style={[box, { alignItems: "flex-start" }]}
      >
        <View style={{ transform: [{ rotate: open ? "90deg" : rtl ? "180deg" : "0deg" }] }}><Icon icon={IconChevronRight} size={18} color="muted" /></View>
      </Pressable>
    );
  }
  if (block.type === "callout") {
    const tone = block.tone ?? "info";
    const sign = <ContentStyleContext.Provider value={{ color: calloutColors(theme, tone).ink }}><Icon icon={TONE_ICONS[tone]} size={18} /></ContentStyleContext.Provider>;
    if (!editable) return <View style={[box, { alignItems: "flex-start" }]} accessible accessibilityRole="image" accessibilityLabel={labels.tones[tone]}>{sign}</View>;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${labels.tone}: ${labels.tones[tone]}`}
        onPress={() => on.patch(block.id, { tone: TONES[(TONES.indexOf(tone) + 1) % TONES.length] })}
        scale="icon"
        radius={theme.radius.control}
        style={[box, { alignItems: "flex-start" }]}
      >
        {sign}
      </Pressable>
    );
  }
  if (block.type === "quote") {
    return <View aria-hidden style={{ width: EDITOR.quoteBar, alignSelf: "stretch", borderRadius: EDITOR.quoteBar, backgroundColor: theme.color.borderStrong, marginEnd: theme.space[3] }} />;
  }
  return null;
}
