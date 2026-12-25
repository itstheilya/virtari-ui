import { useContext, useEffect, useState, type ReactNode } from "react";
import { Image, StyleSheet, Text as RNText, TextInput, View, type TextStyle } from "react-native";
import IconDownload from "@tabler/icons-react-native/IconDownload";
import IconExternalLink from "@tabler/icons-react-native/IconExternalLink";
import IconFile from "@tabler/icons-react-native/IconFile";
import IconPlayerPlayFilled from "@tabler/icons-react-native/IconPlayerPlayFilled";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import IconWorld from "@tabler/icons-react-native/IconWorld";
import IconX from "@tabler/icons-react-native/IconX";
import { Carousel, CarouselSlide } from "@virtari-packages/native-carousel";
import { BaseText, useTheme, type Theme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { Tabs, TabsList, TabsTrigger } from "@virtari-packages/native-tabs";
import { BlockInput } from "./BlockInput";
import { markedText } from "./BlockText";
import { EDITOR, HeadingsContext, bodyText, fileSize, smallText, textAlignOf } from "./Editor.tokens";
import { createItem, itemKey } from "@virtari-packages/native-editor-document";
import type { EditorBlockRowProps, RowShared } from "./row-types";
import { isSafeLinkUrl, safeImageSource } from "@virtari-packages/native-editor-document";
import type { EditorBlock, EditorItem, EditorText } from "@virtari-packages/native-editor-document";

type Props = Pick<EditorBlockRowProps, "block" | "shared" | "forced" | "resync" | "found">;

/* Loaded only when a document holds a video, a file, a formula, a table of contents, tabs, steps, a carousel or a web page. */
export default function ExtraBlock(props: Props) {
  const { block } = props;
  switch (block.type) {
    case "video": return <VideoBlock {...props} />;
    case "file": return <LinkCard block={block} shared={props.shared} icon={IconFile} action={IconDownload} title={block.text || props.shared.labels.blocks.file} note={fileSize(block.bytes)} label={props.shared.labels.file.open} />;
    case "embed": return <LinkCard block={block} shared={props.shared} icon={IconWorld} action={IconExternalLink} title={block.text || hostOf(block.src)} note={block.text ? hostOf(block.src) : ""} label={props.shared.labels.page.open} />;
    case "math": return <MathBlock {...props} />;
    case "toc": return <TocBlock {...props} />;
    case "tabs": return <TabsBlock {...props} />;
    case "steps": return <StepsBlock {...props} />;
    case "carousel": return <CarouselBlock {...props} />;
    default: return null;
  }
}

const hostOf = (address: string | undefined) => /^[a-z][a-z0-9+.-]*:\/\/([^/?#]+)/i.exec(address ?? "")?.[1] ?? address ?? "";
/** An address that may be opened: a web address only, for what a document calls a video, a file or a page. */
const openable = (address: string | undefined) => (address && /^(https?:)?\/\//i.test(address.trim()) && isSafeLinkUrl(address) ? address.trim() : "");

/**
 * A poster, or a quiet surface, with a play button. The editor has no player of its own: the button hands the address to the
 * link handler, and an app with a player draws the block itself through `renderBlock.video`.
 */
function VideoBlock({ block, shared }: Props) {
  const theme = useTheme();
  const { labels, on } = shared;
  const poster = safeImageSource(block.poster);
  const src = openable(block.src);
  const caption = smallText(theme);
  return (
    <View style={{ flex: 1, gap: theme.space[1.5] }}>
      <View style={{ width: `${EDITOR.imageWidth[block.width ?? "full"] * 100}%`, alignSelf: "center", aspectRatio: block.aspectRatio ?? EDITOR.imageRatio, borderRadius: theme.radius.editorBlock, overflow: "hidden", backgroundColor: theme.color.bgMuted, alignItems: "center", justifyContent: "center" }}>
        {poster ? <Image source={{ uri: poster }} accessible={false} resizeMode="cover" style={StyleSheet.absoluteFill} /> : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={block.text ? `${labels.video.play}: ${block.text}` : labels.video.play}
          disabled={!src}
          onPress={() => on.link(src)}
          scale="icon"
          radius={theme.radius.full}
          style={{ width: theme.size.lg, height: theme.size.lg, alignItems: "center", justifyContent: "center", backgroundColor: theme.color.surfaceRaised, boxShadow: theme.shadow.md, opacity: src ? 1 : theme.opacity.disabled }}
        >
          <Icon icon={IconPlayerPlayFilled} size={22} />
        </Pressable>
      </View>
      {block.caption ? <BaseText style={[caption, { color: theme.color.textMuted, textAlign: "center" }]}>{block.caption}</BaseText> : null}
    </View>
  );
}

/** A file, or a web page the editor does not show inside itself: what it is, and a press opens it. */
function LinkCard({ block, shared, icon, action, title, note, label }: { block: EditorBlock; shared: RowShared; icon: IconComponent; action: IconComponent; title: string; note: string; label: string }) {
  const theme = useTheme();
  const src = openable(block.src);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={[label, title, note].filter(Boolean).join(", ")}
      disabled={!src}
      onPress={() => shared.on.link(src)}
      scale="none"
      radius={theme.radius.editorBlock}
      style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: theme.space[3], padding: theme.space[3], borderWidth: 1, borderColor: theme.color.border, backgroundColor: theme.color.bgSubtle }}
    >
      <View style={{ width: theme.size.sm, height: theme.size.sm, alignItems: "center", justifyContent: "center", borderRadius: theme.radius.control, backgroundColor: theme.color.bgMuted }}>
        <Icon icon={icon} size={20} color="muted" />
      </View>
      <View style={{ flex: 1, gap: theme.space[0.5] }}>
        <BaseText numberOfLines={1} ellipsizeMode="middle" style={[smallText(theme, "medium"), { color: theme.color.text }]}>{title}</BaseText>
        {note ? <BaseText numberOfLines={1} style={[theme.type("xs"), { color: theme.color.textMuted }]}>{note}</BaseText> : null}
      </View>
      {src ? <Icon icon={action} size={18} color="subtle" /> : null}
    </Pressable>
  );
}

/**
 * The LaTeX itself, in the code face. There is no typesetter here, and one is too heavy to bring for everyone: an app that has one
 * draws the block through `renderBlock.math`.
 */
function MathBlock({ block, shared }: Props) {
  const theme = useTheme();
  const { editable, labels, on } = shared;
  // A formula reads left to right in every language.
  const mono: TextStyle = { ...theme.type("sm", "normal", "relaxed", "mono"), color: theme.color.text, textAlign: "center", writingDirection: "ltr" };
  return (
    <View style={{ flex: 1, padding: theme.space[3], borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.bgSubtle }}>
      {editable ? (
        <TextInput
          value={block.text}
          onChangeText={(text) => on.patch(block.id, { text })}
          placeholder={labels.blocks.math}
          placeholderTextColor={theme.color.textPlaceholder}
          accessibilityLabel={labels.blocks.math}
          autoCapitalize="none"
          autoCorrect={false}
          multiline
          scrollEnabled={false}
          style={[mono, { padding: 0, includeFontPadding: false, minHeight: mono.lineHeight }]}
        />
      ) : <RNText selectable accessibilityLabel={`${labels.blocks.math}: ${block.text}`} style={mono}>{block.text}</RNText>}
    </View>
  );
}

/** The headings of the document. A press goes to the heading. */
function TocBlock({ shared }: Props) {
  const theme = useTheme();
  const headings = useContext(HeadingsContext);
  const top = headings.reduce((least, heading) => Math.min(least, heading.level), 6);
  return (
    <View role="navigation" accessibilityLabel={shared.labels.blocks.toc} style={{ flex: 1, paddingVertical: theme.space[2], paddingHorizontal: theme.space[3], borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.bgSubtle }}>
      {headings.length ? headings.map((heading) => (
        <Pressable
          key={heading.id}
          accessibilityRole="link"
          accessibilityLabel={heading.text}
          onPress={() => shared.on.jump(heading.id)}
          scale="none"
          radius={theme.radius.control}
          style={{ minHeight: theme.size["2xs"], justifyContent: "center", paddingVertical: theme.space[1], paddingStart: (heading.level - top) * theme.space[4] }}
        >
          <BaseText style={[theme.type("sm", heading.level === top ? "medium" : "normal"), { color: heading.level === top ? theme.color.text : theme.color.textMuted }]}>{heading.text}</BaseText>
        </Pressable>
      )) : <BaseText style={[theme.type("sm"), { color: theme.color.textMuted, paddingVertical: theme.space[1] }]}>{shared.labels.tocEmpty}</BaseText>}
    </View>
  );
}

const NO_WORDS: EditorText = { text: "" };
const PARTS = ["title", "body"] as const;
const titleStyle = (theme: Theme): TextStyle => ({ ...theme.type("base", "semibold", "snug"), color: theme.color.text });
const bodyStyle = (theme: Theme): TextStyle => ({ ...bodyText(theme), color: theme.color.text });

/** The title or the body of an item: an input of the document while editing, text otherwise. Nothing when it is empty and cannot be written. */
function ItemText({ block, item, part, shared, forced, resync, found }: Props & { item: EditorItem; part: "title" | "body" }) {
  const theme = useTheme();
  const { editable, labels, on } = shared;
  const key = itemKey(block.id, item.id, part), unit = item[part] ?? NO_WORDS;
  const style: TextStyle = { ...(part === "title" ? titleStyle(theme) : bodyStyle(theme)), textAlign: textAlignOf(undefined, shared.rtl) };
  const decorations = found?.get(key);
  if (editable) {
    return (
      <View style={{ flexDirection: "row" }}>
        <BlockInput
          unitKey={key} unit={unit} style={style} editable cell={part === "title"} guard={false} placeholder={labels.items[part]} accessibilityLabel={labels.items[part]}
          forced={forced?.key === key ? forced : undefined} resync={resync?.key === key ? resync.n : 0} comments={shared.comments} decorations={decorations} on={on}
        />
      </View>
    );
  }
  if (!unit.text) return null;
  return <RNText selectable style={style}>{markedText(unit, theme, { onLinkPress: on.link, onCommentPress: on.comment, comments: shared.comments, decorations, size: style.fontSize })}</RNText>;
}

/** Adds an item at the end, while editing. */
function AddItem({ block, shared }: Pick<Props, "block" | "shared">) {
  const theme = useTheme();
  if (!shared.editable) return null;
  const name = `${shared.labels.items.add}: ${shared.labels.blocks[block.type]}`;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={name} onPress={() => shared.on.patch(block.id, { items: [...(block.items ?? []), createItem()] })} scale="chip" radius={theme.radius.full}
      style={{ alignSelf: "flex-start", flexDirection: "row", alignItems: "center", gap: theme.space[1], minHeight: theme.size["2xs"], paddingHorizontal: theme.space[3], backgroundColor: theme.color.surfaceContainer }}
    >
      <Icon icon={IconPlus} size={16} color="muted" />
      <BaseText style={[theme.type("sm", "medium"), { color: theme.color.text }]}>{shared.labels.items.add}</BaseText>
    </Pressable>
  );
}

/** Takes one item away, while editing and while another is left. */
function RemoveItem({ block, item, shared }: Pick<Props, "block" | "shared"> & { item: EditorItem }) {
  const theme = useTheme();
  if (!shared.editable || (block.items?.length ?? 0) < 2) return null;
  return (
    <Pressable
      accessibilityRole="button" accessibilityLabel={`${shared.labels.items.remove}: ${item.title?.text || shared.labels.blocks[block.type]}`}
      onPress={() => shared.on.patch(block.id, { items: block.items!.filter((other) => other.id !== item.id) })} scale="icon" radius={theme.radius.control}
      style={{ width: theme.size["2xs"], height: theme.size["2xs"], alignItems: "center", justifyContent: "center" }}
    >
      <Icon icon={IconX} size={16} color="subtle" />
    </Pressable>
  );
}

const TitleRow = ({ children, remove }: { children: ReactNode; remove: ReactNode }) => (
  <View style={{ flexDirection: "row", alignItems: "flex-start" }}><View style={{ flex: 1 }}>{children}</View>{remove}</View>
);

/** Panels with a tab for each. While editing, the open panel shows its title as a field above its text. */
function TabsBlock(props: Props) {
  const theme = useTheme();
  const { block, shared } = props;
  const items = block.items ?? [];
  const [chosen, setChosen] = useState<string | undefined>(undefined);
  // The match a search is on may sit in a panel that is closed: open it.
  const sought = items.find((item) => PARTS.some((part) => props.found?.get(itemKey(block.id, item.id, part))?.some((mark) => mark.found === "active")))?.id;
  useEffect(() => { if (sought) setChosen(sought); }, [sought]);
  const open = items.find((item) => item.id === chosen) ?? items[0];
  return (
    <View style={{ flex: 1, gap: theme.space[3] }}>
      <Tabs value={open?.id ?? ""} onValueChange={setChosen}>
        <TabsList size="sm" accessibilityLabel={shared.labels.blocks.tabs}>
          {items.map((item, index) => <TabsTrigger key={item.id} value={item.id}>{item.title?.text || `${shared.labels.blocks.tabs} ${index + 1}`}</TabsTrigger>)}
        </TabsList>
      </Tabs>
      {open ? (
        <View key={open.id} role="tabpanel" accessibilityLabel={open.title?.text} style={{ gap: theme.space[1.5] }}>
          {shared.editable ? <TitleRow remove={<RemoveItem block={block} item={open} shared={shared} />}><ItemText {...props} item={open} part="title" /></TitleRow> : null}
          <ItemText {...props} item={open} part="body" />
        </View>
      ) : null}
      <AddItem block={block} shared={shared} />
    </View>
  );
}

/** Numbered steps, each with a title and its text, joined by a line. */
function StepsBlock(props: Props) {
  const theme = useTheme();
  const { block, shared } = props;
  const items = block.items ?? [];
  const dot = theme.size["2xs"];
  return (
    <View style={{ flex: 1, gap: theme.space[3] }}>
      <View role="list">
        {items.map((item, index) => (
          <View key={item.id} role="listitem" style={{ flexDirection: "row", gap: theme.space[3] }}>
            <View aria-hidden style={{ alignItems: "center" }}>
              <View style={{ width: dot, height: dot, alignItems: "center", justifyContent: "center", borderRadius: theme.radius.full, backgroundColor: theme.color.primaryBg }}>
                <RNText style={[theme.type("sm", "semibold"), { color: theme.color.primaryText, fontVariant: ["tabular-nums"] }]}>{index + 1}</RNText>
              </View>
              {index < items.length - 1 ? <View style={{ flex: 1, width: 1, marginVertical: theme.space[1], backgroundColor: theme.color.border }} /> : null}
            </View>
            <View style={{ flex: 1, gap: theme.space[1], paddingTop: theme.space[0.5], paddingBottom: index < items.length - 1 ? theme.space[4] : 0 }}>
              <TitleRow remove={<RemoveItem block={block} item={item} shared={shared} />}><ItemText {...props} item={item} part="title" /></TitleRow>
              <ItemText {...props} item={item} part="body" />
            </View>
          </View>
        ))}
      </View>
      <AddItem block={block} shared={shared} />
    </View>
  );
}

/** Slides, one at a time, each a picture with a title and its text. */
function CarouselBlock(props: Props) {
  const theme = useTheme();
  const { block, shared } = props;
  const { labels } = shared;
  const items = block.items ?? [];
  return (
    <View style={{ flex: 1, gap: theme.space[3] }}>
      <Carousel
        accessibilityLabel={labels.blocks.carousel}
        // Dots under the slide, which can be pressed: buttons over a slide would lie on its words.
        paginationPosition="outside"
        slideLabel={(slide, count) => labels.items.slide.replace("{index}", String(slide)).replace("{count}", String(count))}
        // A sideways drag inside a field moves the caret, so slides change by the buttons and the dots while editing.
        allowTouchMove={!shared.editable}
        size="sm"
      >
        {items.map((item) => {
          const picture = safeImageSource(item.image?.src);
          return (
            <CarouselSlide key={item.id} style={{ gap: theme.space[2], paddingHorizontal: theme.space[1] }}>
              {picture ? (
                <Image
                  source={{ uri: picture }} accessible={Boolean(item.image?.alt)} accessibilityRole="image" accessibilityLabel={item.image?.alt || undefined} resizeMode="cover"
                  style={{ width: "100%", aspectRatio: item.image?.aspectRatio ?? EDITOR.imageRatio, borderRadius: theme.radius.editorBlock, backgroundColor: theme.color.bgMuted }}
                />
              ) : null}
              <TitleRow remove={<RemoveItem block={block} item={item} shared={shared} />}><ItemText {...props} item={item} part="title" /></TitleRow>
              <ItemText {...props} item={item} part="body" />
            </CarouselSlide>
          );
        })}
      </Carousel>
      <AddItem block={block} shared={shared} />
    </View>
  );
}
