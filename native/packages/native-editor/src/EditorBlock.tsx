import { Suspense, lazy, memo, type ReactNode } from "react";
import { Text as RNText, View, type TextStyle } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import IconTrash from "@tabler/icons-react-native/IconTrash";
import { BaseText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { springTo, withAlpha } from "@virtari-packages/native-utils";
import { BlockInput } from "./BlockInput";
import { markedText } from "./BlockText";
import { EDITOR, FRAME, blockSpace, blockText, calloutColors, textAlignOf } from "./Editor.tokens";
import { Grip, PickMark } from "./Grip";
import { ImageBlock } from "./ImageBlock";
import { Marker } from "./Marker";
import { headingLevel, isTextBlock, isUnknownBlock } from "@virtari-packages/native-editor-document";
import type { EditorBlockRowProps } from "./row-types";

/*
 * Code and tables load when a document first shows one, so an editor that never does stays light: a `require` inside a function is
 * not run until it is called. A dynamic `import()` would do the same, but Jest cannot run one here.
 */
// eslint-disable-next-line @typescript-eslint/no-require-imports
const CodeBody = lazy(() => Promise.resolve().then(() => require("./CodeBody") as typeof import("./CodeBody")));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const TableBlock = lazy(() => Promise.resolve().then(() => require("./TableBlock") as typeof import("./TableBlock")));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const ExtraBlock = lazy(() => Promise.resolve().then(() => require("./ExtraBlock") as typeof import("./ExtraBlock")));
/** Built-in blocks an app may draw itself through `renderBlock`, by their own name. */
const EXTRA = ["video", "file", "math", "toc", "tabs", "steps", "carousel"];

/** One block: grip, marker and its input, or the read-only text. */
export const EditorBlockRow = memo(function EditorBlockRow(props: EditorBlockRowProps) {
  const { block, index, last, ordinal, previous, forced, resync, found, selecting, selected, shared, frame } = props;
  const { editable, draggable, labels, drag, on } = shared;
  const theme = useTheme();
  const reduced = useReducedMotion();
  const style: TextStyle = { ...blockText(theme, block.type, block.checked), textAlign: textAlignOf(block.align, shared.rtl) };
  const lineHeight = style.lineHeight ?? 24;
  const heading = headingLevel(block.type);
  const boxed = block.type === "code" || (block.type !== "divider" && !isTextBlock(block));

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
    return { zIndex: held ? 1 : 0, transform: [{ translateY: held ? drag.y.value + drag.scrolled.value : shift.value }, { scale: 1 + lifted.value * (EDITOR.lift - 1) }] };
  });
  const backdrop = useAnimatedStyle(() => ({ opacity: lifted.value }));

  let body: ReactNode;
  if (block.type === "divider") {
    body = <View accessibilityRole="none" style={{ flex: 1, height: lineHeight, justifyContent: "center" }}><View style={{ height: 1, backgroundColor: theme.color.border }} /></View>;
  } else if (block.type === "image") {
    body = <ImageBlock block={block} shared={shared} />;
  } else if (block.type === "code") {
    const mono = theme.type("sm", "normal", 1.6, "mono");
    body = (
      <Suspense fallback={<View style={{ flex: 1, paddingVertical: theme.space[3], paddingHorizontal: theme.space[4], borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.surfaceContainer }}><RNText style={[mono, { color: theme.color.text }]}>{block.text}</RNText></View>}>
        <CodeBody block={block} shared={shared} />
      </Suspense>
    );
  } else if (block.type === "table") {
    body = (
      <Suspense fallback={<View style={{ flex: 1, minHeight: theme.size.sm * (block.table?.rows.length ?? 1), borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.bgSubtle }} />}>
        <TableBlock block={block} shared={shared} forced={forced} resync={resync} found={found} />
      </Suspense>
    );
  } else if (block.type === "embed" || isUnknownBlock(block) || EXTRA.includes(block.type)) {
    const renderer = block.type === "embed" ? shared.renderBlock?.[block.kind ?? ""] : isUnknownBlock(block) ? undefined : shared.renderBlock?.[block.type];
    // What the editor draws itself: the new blocks, and a web page that came as an embed with an address and no renderer.
    const own = !renderer && (EXTRA.includes(block.type) || (block.type === "embed" && Boolean(block.src)));
    body = own ? (
      <Suspense fallback={<View style={{ flex: 1, minHeight: theme.size.md, borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.bgSubtle }} />}>
        <ExtraBlock block={block} shared={shared} forced={forced} resync={resync} found={found} />
      </Suspense>
    ) : (
      <View style={{ flex: 1 }}>
        {renderer
          ? renderer.render({ block, editable, update: (fields) => on.patch(block.id, fields), remove: () => on.remove(block.id) })
          : <View style={{ padding: theme.space[3], borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.bgSubtle }}><BaseText style={[theme.type("sm"), { color: theme.color.textMuted }]}>{`${labels.unknownBlock}${block.kind || isUnknownBlock(block) ? ` (${block.kind || block.type})` : ""}`}</BaseText></View>}
      </View>
    );
  } else {
    const options = { onLinkPress: on.link, onCommentPress: on.comment, comments: shared.comments, decorations: found?.get(block.id), size: style.fontSize };
    const text = (
      <>
        <Marker block={block} ordinal={ordinal} lineHeight={lineHeight} shared={shared} />
        {editable
          ? <BlockInput unitKey={block.id} unit={block} style={style} editable placeholder={props.placeholder} accessibilityLabel={labels.blocks[block.type]} forced={forced?.key === block.id ? forced : undefined} resync={resync?.key === block.id ? resync.n : 0} guard={shared.guard} comments={shared.comments} decorations={options.decorations} on={on} />
          : <RNText selectable accessibilityRole={heading ? "header" : undefined} aria-level={heading ? Math.min(6, shared.headingLevel + heading - 1) : undefined} style={[style, FILL]}>{markedText(block, theme, options)}</RNText>}
      </>
    );
    if (block.type === "quote") {
      // The bar is the start edge of the quote itself, as it is on the web.
      body = <View style={{ flex: 1, flexDirection: "row", alignItems: "flex-start", paddingStart: theme.space[3], borderStartWidth: EDITOR.quoteBar, borderStartColor: theme.color.borderStrong }}>{text}</View>;
    } else if (block.type === "callout") {
      const tone = calloutColors(theme, block.tone);
      body = <View style={{ flex: 1, flexDirection: "row", alignItems: "flex-start", padding: theme.space[3], borderRadius: theme.radius.editorBlock, borderWidth: 1, borderColor: tone.edge, backgroundColor: tone.fill }}>{text}</View>;
    } else body = text;
  }

  // A row of an accordion: the frame runs on from row to row, with a line above each title.
  const framed = frame !== undefined;
  const base = framed ? Math.floor(frame / FRAME.base) : 0;
  if (framed) {
    const head = Boolean(frame & FRAME.head), first = Boolean(frame & FRAME.first), end = Boolean(frame & FRAME.last);
    const edge = theme.color.border, corner = theme.radius.editorBlock;
    body = (
      <View
        style={{
          flex: 1, flexDirection: "row", alignItems: "flex-start", paddingHorizontal: theme.space[3], paddingTop: head ? theme.space[2.5] : 0, paddingBottom: theme.space[2.5],
          paddingStart: theme.space[3] + ((block.indent ?? 0) - base) * EDITOR.indent, borderStartWidth: 1, borderEndWidth: 1, borderTopWidth: head ? 1 : 0, borderBottomWidth: end ? 1 : 0, borderColor: edge,
          borderTopStartRadius: first ? corner : 0, borderTopEndRadius: first ? corner : 0, borderBottomStartRadius: end ? corner : 0, borderBottomEndRadius: end ? corner : 0,
        }}
      >
        {body}
      </View>
    );
  }

  const name = labels.blocks[block.type] ?? labels.blocks.embed;
  const side = boxed ? theme.size["2xs"] : lineHeight;
  return (
    <Animated.View
      onLayout={(event) => on.layout(block.id, event.nativeEvent.layout.y, event.nativeEvent.layout.height)}
      style={[{ flexDirection: "row", alignItems: "flex-start", marginTop: framed && !(frame & FRAME.first) ? 0 : blockSpace(theme, block, previous), paddingStart: (framed ? base : block.indent ?? 0) * EDITOR.indent }, placed]}
    >
      <Animated.View pointerEvents="none" style={[COVER(theme.space[1]), { borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.surfaceRaised, boxShadow: theme.shadow.lg, borderWidth: 1, borderColor: withAlpha(theme.color.text, 0.08) }, backdrop]} />
      {selected ? <View pointerEvents="none" style={[COVER(theme.space[1]), { borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.primaryBg }]} /> : null}
      {selecting ? <PickMark selected={selected} height={side} /> : draggable ? <Grip id={block.id} index={index} last={last} height={side} shared={shared} /> : null}
      {body}
      {editable && !selecting && (boxed || block.type === "divider") && block.type !== "code" ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${labels.removeBlock}: ${name}`}
          onPress={() => on.remove(block.id)}
          scale="icon"
          radius={theme.radius.control}
          style={{ width: EDITOR.grip, height: side, alignItems: "flex-end", justifyContent: "center" }}
        >
          <Icon icon={IconTrash} size={EDITOR.gripIcon} color="subtle" />
        </Pressable>
      ) : null}
      {selecting ? (
        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={`${labels.selectBlock}: ${block.text || name}`}
          accessibilityState={{ checked: selected }}
          onPress={() => on.pick(block.id)}
          style={COVER(0)}
        />
      ) : null}
    </Animated.View>
  );
});

const FILL = { flex: 1 } as const;
const COVER = (out: number) => ({ position: "absolute", top: -out, bottom: -out, start: -out, end: -out }) as const;
