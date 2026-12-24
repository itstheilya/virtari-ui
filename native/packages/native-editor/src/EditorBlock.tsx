import { memo, useState, type ReactNode } from "react";
import { Image, Platform, Text as RNText, TextInput, View, type TextStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useDerivedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconGripVertical from "@tabler/icons-react-native/IconGripVertical";
import IconTrash from "@tabler/icons-react-native/IconTrash";
import { CodeEditor, monoFamily } from "@virtari-packages/native-code";
import { ContentStyleContext, useReducedMotion, useTheme, type Theme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { fadeTo, springTo, withAlpha, type TextInputRef } from "@virtari-packages/native-utils";
import { EDITOR, blockSpace, blockText } from "./Editor.tokens";
import type { EditorLabels } from "./labels";
import { segmentsOf, type EditorBlock, type EditorBlockType, type EditorSelection } from "./model";

const WEB = Platform.OS === "web";

/**
 * The block's text as nested spans. `neutral` is for the web, where the styled
 * text lies over a plain textarea and has to keep its exact widths: bold is
 * drawn as a thicker stroke, italic as a dotted underline, and inline code
 * keeps the body typeface.
 */
export function markedText(block: Pick<EditorBlock, "text" | "marks">, theme: Theme, neutral: boolean, onLinkPress?: (href: string) => void): ReactNode {
  const { color } = theme;
  return segmentsOf(block).map((segment, index) => {
    const style: { -readonly [K in keyof TextStyle]: TextStyle[K] } = {};
    if (segment.bold) Object.assign(style, neutral ? { textShadowColor: color.text, textShadowOffset: { width: 0.55, height: 0 }, textShadowRadius: 0 } : { fontWeight: theme.fontWeight.bold });
    // An italic face has its own widths, so over a textarea it is marked and not slanted.
    if (segment.italic && !neutral) style.fontStyle = "italic";
    const dotted = segment.italic && neutral;
    if (segment.code) Object.assign(style, { backgroundColor: color.bgMuted, color: color.accentText }, neutral ? null : { fontFamily: monoFamily(theme) });
    if (segment.href !== undefined) style.color = color.textLink;
    const lines = [segment.href !== undefined || dotted ? "underline" : "", segment.strike ? "line-through" : ""].filter(Boolean).join(" ");
    if (lines) style.textDecorationLine = lines as TextStyle["textDecorationLine"];
    if (dotted && segment.href === undefined && !segment.strike) style.textDecorationStyle = "dotted";
    if (!Object.keys(style).length) return segment.text;
    const press = segment.href !== undefined && onLinkPress ? () => onLinkPress(segment.href!) : undefined;
    return <RNText key={index} style={style} onPress={press} accessibilityRole={press ? "link" : undefined}>{segment.text}</RNText>;
  });
}

export interface BlockHandlers {
  register: (id: string, input: TextInputRef | null) => void;
  change: (id: string, text: string) => void;
  select: (id: string, selection: EditorSelection) => void;
  /** True when the key was used up, so the platform must not act on it as well. */
  key: (id: string, key: string) => boolean | undefined;
  focus: (id: string) => void;
  blur: (id: string) => void;
  check: (id: string) => void;
  remove: (id: string) => void;
  layout: (id: string, y: number, height: number) => void;
  dragEnd: (from: number, to: number) => void;
  step: (id: string, by: number) => void;
  link: (href: string) => void;
}

export interface DragState {
  from: SharedValue<number>;
  to: SharedValue<number>;
  y: SharedValue<number>;
  rows: SharedValue<Array<{ y: number; h: number }>>;
}

export interface EditorBlockRowProps {
  block: EditorBlock;
  index: number;
  count: number;
  ordinal: number;
  previous: EditorBlockType | undefined;
  editable: boolean;
  draggable: boolean;
  placeholder?: string;
  forced?: EditorSelection;
  headingLevel: number;
  labels: EditorLabels;
  drag: DragState;
  on: BlockHandlers;
}

interface InputProps extends Pick<EditorBlockRowProps, "block" | "editable" | "placeholder" | "forced" | "on" | "labels"> {
  style: TextStyle;
}

function BlockInput({ block, editable, placeholder, forced, on, labels, style }: InputProps) {
  const theme = useTheme();
  const { id } = block;
  const shared = {
    ref: (input: TextInputRef | null) => on.register(id, input),
    testID: `editor-block-${id}`,
    multiline: true,
    scrollEnabled: false,
    editable,
    placeholder,
    placeholderTextColor: theme.color.textPlaceholder,
    selection: forced,
    selectionColor: theme.color.primarySolid,
    textAlignVertical: "top" as const,
    accessibilityLabel: block.text ? undefined : labels.blocks[block.type],
    onChangeText: (text: string) => on.change(id, text),
    onSelectionChange: (event: { nativeEvent: { selection: EditorSelection } }) => on.select(id, event.nativeEvent.selection),
    onKeyPress: (event: { nativeEvent: { key: string }; preventDefault?: () => void }) => { if (on.key(id, event.nativeEvent.key)) event.preventDefault?.(); },
    onFocus: () => on.focus(id),
    onBlur: () => on.blur(id),
  };
  if (!WEB) {
    return (
      <TextInput {...shared} style={[style, INPUT]}>
        {block.text ? <RNText>{markedText(block, theme, false)}</RNText> : undefined}
      </TextInput>
    );
  }
  // The textarea lies under the styled text: it draws the caret and the selection, the text above draws the words.
  return (
    <View style={FILL}>
      <TextInput {...shared} value={block.text} style={[style, INPUT, OVER, { color: "transparent", caretColor: theme.color.text, outlineWidth: 0, scrollMarginBottom: 96 } as TextStyle]} />
      <RNText aria-hidden pointerEvents="none" style={style}>{markedText(block, theme, true)}{"\u200b"}</RNText>
    </View>
  );
}

function Marker({ block, ordinal, editable, labels, on, lineHeight }: Pick<EditorBlockRowProps, "block" | "ordinal" | "editable" | "labels" | "on"> & { lineHeight: number }) {
  const theme = useTheme();
  const box = { width: EDITOR.marker, height: lineHeight, alignItems: "center", justifyContent: "center" } as const;
  if (block.type === "bullet") {
    return <View style={box} aria-hidden><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: theme.color.textMuted }} /></View>;
  }
  if (block.type === "number") {
    return <View style={[box, { alignItems: "flex-end", paddingEnd: theme.space[1.5] }]}><RNText style={[theme.type("base", "normal", "relaxed"), { color: theme.color.textMuted, fontVariant: ["tabular-nums"] }]}>{`${ordinal}.`}</RNText></View>;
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
  if (block.type === "quote") {
    return <View aria-hidden style={{ width: EDITOR.quoteBar, alignSelf: "stretch", borderRadius: EDITOR.quoteBar, backgroundColor: theme.color.borderStrong, marginEnd: theme.space[3] }} />;
  }
  return null;
}

function Grip({ index, count, drag, labels, on, id, height }: Pick<EditorBlockRowProps, "index" | "count" | "drag" | "labels" | "on"> & { id: string; height: number }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const pan = usePanGesture({
    minDistance: 2,
    onActivate: () => {
      "worklet";
      drag.y.value = 0;
      drag.to.value = index;
      drag.from.value = index;
    },
    onUpdate: (event) => {
      "worklet";
      if (drag.from.value !== index) return;
      const rows = drag.rows.value, own = rows[index];
      if (!own) return;
      drag.y.value = event.translationY;
      const centre = own.y + own.h / 2 + event.translationY;
      let to = index;
      for (let i = index + 1; i < rows.length; i++) if (centre > rows[i]!.y + rows[i]!.h / 2) to = i;
      for (let i = index - 1; i >= 0; i--) if (centre < rows[i]!.y + rows[i]!.h / 2) to = i;
      drag.to.value = to;
    },
    onDeactivate: (event) => {
      "worklet";
      if (drag.from.value !== index) return;
      if (event.canceled) drag.to.value = index;
      const rows = drag.rows.value, own = rows[index], target = rows[drag.to.value], to = drag.to.value;
      const rest = !own || !target ? 0 : to > index ? target.y + target.h - own.y - own.h : target.y - own.y;
      // A timed landing, not a spring: the order is committed when it ends, and a spring takes a second to come to rest.
      drag.y.value = fadeTo(rest, 220, "fluid", reduced, () => {
        "worklet";
        scheduleOnRN(on.dragEnd, index, to);
      });
    },
  });
  return (
    <GestureDetector gesture={pan} touchAction="none" userSelect="none">
      <View
        accessible
        accessibilityLabel={labels.reorder}
        accessibilityActions={[...(index > 0 ? [{ name: "decrement", label: labels.moveUp }] : []), ...(index < count - 1 ? [{ name: "increment", label: labels.moveDown }] : [])]}
        onAccessibilityAction={(event) => on.step(id, event.nativeEvent.actionName === "increment" ? 1 : -1)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
        style={[{ width: EDITOR.grip, height, alignItems: "flex-start", justifyContent: "center" }, WEB ? ({ cursor: "grab" } as object) : null]}
      >
        <Icon icon={IconGripVertical} size={EDITOR.gripIcon} color="subtle" />
      </View>
    </GestureDetector>
  );
}

function ImageBlock({ block }: { block: EditorBlock }) {
  const theme = useTheme();
  const [ratio, setRatio] = useState(block.aspectRatio);
  return (
    <Image
      source={{ uri: block.src }}
      accessible
      accessibilityRole="image"
      accessibilityLabel={block.text || undefined}
      resizeMode="cover"
      onLoad={(event) => {
        const source = (event.nativeEvent as { source?: { width?: number; height?: number } }).source;
        if (!block.aspectRatio && source?.width && source.height) setRatio(source.width / source.height);
      }}
      style={{ width: "100%", aspectRatio: ratio ?? EDITOR.imageRatio, borderRadius: theme.radius.md, backgroundColor: theme.color.bgMuted }}
    />
  );
}

/** One block: grip, marker and its input, or the read-only text. */
export const EditorBlockRow = memo(function EditorBlockRow(props: EditorBlockRowProps) {
  const { block, index, count, ordinal, previous, editable, draggable, labels, drag, on } = props;
  const theme = useTheme();
  const reduced = useReducedMotion();
  const style = blockText(theme, block.type, block.checked);
  const lineHeight = style.lineHeight ?? 24;
  const heading = block.type === "h1" ? 1 : block.type === "h2" ? 2 : block.type === "h3" ? 3 : 0;

  const lifted = useDerivedValue(() => springTo(drag.from.value === index ? 1 : 0, "press", reduced));
  const shift = useDerivedValue(() => {
    const from = drag.from.value, to = drag.to.value;
    if (from < 0 || from === index) return 0;
    const all = drag.rows.value, moved = all[from], after = all[from + 1], before = all[from - 1];
    if (!moved) return 0;
    const slot = moved.h + (after ? after.y - moved.y - moved.h : before ? moved.y - before.y - before.h : 0);
    const want = from < to && index > from && index <= to ? -slot : from > to && index >= to && index < from ? slot : 0;
    return springTo(want, "settle", reduced);
  });
  const placed = useAnimatedStyle(() => {
    const held = drag.from.value === index;
    return { zIndex: held ? 1 : 0, transform: [{ translateY: held ? drag.y.value : shift.value }, { scale: 1 + lifted.value * (EDITOR.lift - 1) }] };
  });
  const backdrop = useAnimatedStyle(() => ({ opacity: lifted.value }));

  let body: ReactNode;
  if (block.type === "divider") {
    body = <View accessibilityRole="none" style={{ flex: 1, height: lineHeight, justifyContent: "center" }}><View style={{ height: 1, backgroundColor: theme.color.border }} /></View>;
  } else if (block.type === "image") {
    body = <View style={FILL}><ImageBlock block={block} /></View>;
  } else if (block.type === "code") {
    body = (
      <View style={FILL}>
        <CodeEditor
          ref={(input) => on.register(block.id, input)}
          value={block.text}
          onValueChange={(text) => on.change(block.id, text)}
          language={block.language ?? "plaintext"}
          editorLabel={labels.codeLanguage}
          readOnly={!editable}
          showLineNumbers={false}
          wrap
          size="sm"
          accessoryKeys={false}
          onFocus={() => on.focus(block.id)}
          onBlur={() => on.blur(block.id)}
          onKeyPress={(event) => { if (on.key(block.id, event.nativeEvent.key)) event.preventDefault(); }}
          onSelectionChange={(event) => on.select(block.id, event.nativeEvent.selection)}
        />
      </View>
    );
  } else {
    body = (
      <>
        <Marker block={block} ordinal={ordinal} editable={editable} labels={labels} on={on} lineHeight={lineHeight} />
        {editable
          ? <BlockInput block={block} editable placeholder={props.placeholder} forced={props.forced} on={on} labels={labels} style={style} />
          : <RNText accessibilityRole={heading ? "header" : undefined} aria-level={heading ? props.headingLevel + heading - 1 : undefined} style={[style, FILL]}>{markedText(block, theme, false, on.link)}</RNText>}
      </>
    );
  }

  return (
    <Animated.View
      onLayout={(event) => on.layout(block.id, event.nativeEvent.layout.y, event.nativeEvent.layout.height)}
      style={[{ flexDirection: "row", alignItems: "flex-start", marginTop: blockSpace(theme, block.type, previous) }, placed]}
    >
      <Animated.View pointerEvents="none" style={[{ position: "absolute", top: -theme.space[1], bottom: -theme.space[1], start: -theme.space[1], end: -theme.space[1], borderRadius: theme.radius.md, backgroundColor: theme.color.surfaceRaised, boxShadow: theme.shadow.lg, borderWidth: 1, borderColor: withAlpha(theme.color.text, 0.08) }, backdrop]} />
      {draggable ? <Grip id={block.id} index={index} count={count} drag={drag} labels={labels} on={on} height={block.type === "image" || block.type === "code" ? theme.size.xs : lineHeight} /> : null}
      {body}
      {editable && (block.type === "divider" || block.type === "image") ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${labels.removeBlock}: ${labels.blocks[block.type]}`}
          onPress={() => on.remove(block.id)}
          scale="icon"
          radius={theme.radius.control}
          style={{ width: EDITOR.grip, height: lineHeight, alignItems: "flex-end", justifyContent: "center" }}
        >
          <Icon icon={IconTrash} size={EDITOR.gripIcon} color="subtle" />
        </Pressable>
      ) : null}
    </Animated.View>
  );
});

const FILL = { flex: 1 } as const;
const INPUT: TextStyle = { flex: 1, padding: 0, margin: 0, borderWidth: 0, backgroundColor: "transparent", includeFontPadding: false };
const OVER: TextStyle = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 };
