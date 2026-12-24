import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Keyboard, Platform, ScrollView, TextInput, View } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import IconArrowBackUp from "@tabler/icons-react-native/IconArrowBackUp";
import IconArrowForwardUp from "@tabler/icons-react-native/IconArrowForwardUp";
import IconBlockquote from "@tabler/icons-react-native/IconBlockquote";
import IconBold from "@tabler/icons-react-native/IconBold";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconCode from "@tabler/icons-react-native/IconCode";
import IconH1 from "@tabler/icons-react-native/IconH1";
import IconH2 from "@tabler/icons-react-native/IconH2";
import IconH3 from "@tabler/icons-react-native/IconH3";
import IconItalic from "@tabler/icons-react-native/IconItalic";
import IconKeyboardHide from "@tabler/icons-react-native/IconKeyboardHide";
import IconLink from "@tabler/icons-react-native/IconLink";
import IconList from "@tabler/icons-react-native/IconList";
import IconListCheck from "@tabler/icons-react-native/IconListCheck";
import IconListNumbers from "@tabler/icons-react-native/IconListNumbers";
import IconPhoto from "@tabler/icons-react-native/IconPhoto";
import IconPilcrow from "@tabler/icons-react-native/IconPilcrow";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import IconSeparatorHorizontal from "@tabler/icons-react-native/IconSeparatorHorizontal";
import IconSourceCode from "@tabler/icons-react-native/IconSourceCode";
import IconStrikethrough from "@tabler/icons-react-native/IconStrikethrough";
import IconUnlink from "@tabler/icons-react-native/IconUnlink";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, ContentStyleContext, Portal, Surface, usePortalOrigin, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Pressable, usePresence } from "@virtari-packages/native-primitives";
import { EDITOR } from "./Editor.tokens";
import type { EditorLabels } from "./labels";
import type { EditorBlockType, EditorMarkType } from "./model";

const WEB = Platform.OS === "web";

export const BLOCK_ICONS: Record<EditorBlockType, IconComponent> = {
  paragraph: IconPilcrow, h1: IconH1, h2: IconH2, h3: IconH3, bullet: IconList, number: IconListNumbers, check: IconListCheck,
  quote: IconBlockquote, code: IconSourceCode, divider: IconSeparatorHorizontal, image: IconPhoto,
};
const MARK_ICONS: Record<EditorMarkType, IconComponent> = { bold: IconBold, italic: IconItalic, strike: IconStrikethrough, code: IconCode, link: IconLink };
const MARKS: EditorMarkType[] = ["bold", "italic", "strike", "code", "link"];

/** How far the keyboard covers the bottom of the place overlays are drawn in. */
function useKeyboardInset(active: boolean): number {
  const origin = usePortalOrigin();
  const [inset, setInset] = useState(0);
  useEffect(() => {
    if (!active) return;
    if (WEB) {
      const viewport = window.visualViewport;
      if (!viewport) return;
      const measure = () => setInset(Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop));
      measure();
      viewport.addEventListener("resize", measure);
      viewport.addEventListener("scroll", measure);
      return () => { viewport.removeEventListener("resize", measure); viewport.removeEventListener("scroll", measure); };
    }
    // Where the system resizes the window for the keyboard, the host already ends above it and the overlap is zero.
    const measure = (top: number | undefined) => {
      if (top === undefined) { setInset(0); return; }
      void origin().then((host) => setInset(Math.max(0, host.y + host.height - top)));
    };
    measure(Keyboard.metrics?.()?.screenY);
    const subscriptions = [
      Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillChangeFrame" : "keyboardDidShow", (event) => measure(event.endCoordinates.screenY)),
      Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () => setInset(0)),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, [active, origin]);
  return active ? inset : 0;
}

function ToolButton({ icon, label, onPress, selected, disabled }: { icon: IconComponent; label: string; onPress: () => void; selected?: boolean; disabled?: boolean }) {
  const theme = useTheme();
  const ink = selected ? theme.color.primaryText : theme.color.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: Boolean(selected) }}
      aria-pressed={selected === undefined ? undefined : selected}
      disabled={disabled}
      focusable={false}
      onPress={onPress}
      scale="icon"
      light={ink}
      radius={theme.radius.control}
      ringInset
      style={({ pressed, hovered }) => ({
        width: EDITOR.toolButton, height: EDITOR.toolButton, alignItems: "center", justifyContent: "center",
        backgroundColor: selected ? theme.color.primaryBg : pressed || hovered ? theme.color.surfaceHover : "transparent",
        opacity: disabled ? theme.opacity.disabled : 1,
      })}
    >
      <ContentStyleContext.Provider value={{ color: ink, iconSize: EDITOR.toolIcon }}><Icon icon={icon} /></ContentStyleContext.Provider>
    </Pressable>
  );
}

export interface EditorToolbarProps {
  open: boolean;
  labels: EditorLabels;
  /** Which marks the caret or selection carries. */
  active: Partial<Record<EditorMarkType, boolean>>;
  /** Marks do not apply in a code block or with nothing focused. */
  marksEnabled: boolean;
  linkEnabled: boolean;
  blockType: EditorBlockType | null;
  blockTypes: EditorBlockType[];
  /** Text after a slash. While it is set the bar offers blocks, filtered by it. */
  slash: string | null;
  /** The address being edited, or null when the link row is closed. */
  link: string | null;
  canUndo: boolean;
  canRedo: boolean;
  onMark: (type: Exclude<EditorMarkType, "link">) => void;
  onBlock: (type: EditorBlockType) => void;
  onLinkOpen: () => void;
  onLinkApply: (href: string) => void;
  onLinkRemove: () => void;
  onLinkCancel: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onHide: () => void;
}

/** The bar that rides on top of the keyboard while a block has focus. */
export function EditorToolbar(props: EditorToolbarProps) {
  const { open, labels, active, marksEnabled, linkEnabled, blockType, blockTypes, slash, link, canUndo, canRedo } = props;
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const presence = usePresence(open, { spring: "slide", exit: 120 });
  const keyboard = useKeyboardInset(presence.mounted);
  const [picking, setPicking] = useState(false);
  const [href, setHref] = useState("");
  useEffect(() => { if (link !== null) setHref(link); }, [link]);
  useEffect(() => { if (!open) setPicking(false); }, [open]);
  const rise = useAnimatedStyle(() => ({ opacity: presence.opacity.value, transform: [{ translateY: (1 - presence.progress.value) * 24 }] }));

  const offered = useMemo(() => {
    if (slash === null) return blockTypes;
    const query = slash.toLowerCase();
    return blockTypes.filter((type) => type.includes(query) || labels.blocks[type].toLowerCase().includes(query));
  }, [blockTypes, slash, labels]);
  if (!presence.mounted) return null;

  const blocks = slash !== null || picking;
  let row: ReactNode;
  if (link !== null) {
    row = (
      <View style={{ flexDirection: "row", alignItems: "center", gap: theme.space[1], flex: 1 }}>
        <TextInput
          autoFocus
          value={href}
          onChangeText={setHref}
          onSubmitEditing={() => props.onLinkApply(href.trim())}
          placeholder="https://"
          placeholderTextColor={theme.color.textPlaceholder}
          accessibilityLabel={labels.linkAddress}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          returnKeyType="done"
          style={[theme.type("base"), { flex: 1, minHeight: EDITOR.toolButton, paddingHorizontal: theme.space[3], color: theme.color.text, backgroundColor: theme.surface.field.fill, borderRadius: theme.radius.input, borderWidth: 1, borderColor: theme.color.borderInput }]}
        />
        <ToolButton icon={IconCheck} label={labels.applyLink} onPress={() => props.onLinkApply(href.trim())} disabled={!href.trim()} />
        {link ? <ToolButton icon={IconUnlink} label={labels.removeLink} onPress={props.onLinkRemove} /> : null}
        <ToolButton icon={IconX} label={labels.cancel} onPress={props.onLinkCancel} />
      </View>
    );
  } else if (blocks) {
    row = (
      <>
        {slash === null ? <ToolButton icon={IconX} label={labels.cancel} onPress={() => setPicking(false)} /> : null}
        <ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ gap: theme.space[1], alignItems: "center" }}>
          {offered.map((type) => {
            const chosen = type === blockType;
            const ink = chosen ? theme.color.primaryText : theme.color.text;
            return (
              <Pressable
                key={type}
                accessibilityRole="button"
                accessibilityLabel={labels.blocks[type]}
                accessibilityState={{ selected: chosen }}
                focusable={false}
                onPress={() => { setPicking(false); props.onBlock(type); }}
                scale="control"
                light={ink}
                radius={theme.radius.control}
                ringInset
                style={({ pressed, hovered }) => ({
                  flexDirection: "row", alignItems: "center", gap: theme.space[1.5], minHeight: EDITOR.toolButton, paddingHorizontal: theme.space[3],
                  backgroundColor: chosen ? theme.color.primaryBg : pressed || hovered ? theme.color.surfaceHover : theme.color.surfaceContainer,
                })}
              >
                <ContentStyleContext.Provider value={{ color: ink, iconSize: 18 }}><Icon icon={BLOCK_ICONS[type]} /></ContentStyleContext.Provider>
                <BaseText style={[theme.type("sm", "medium"), { color: ink }]}>{labels.blocks[type]}</BaseText>
              </Pressable>
            );
          })}
        </ScrollView>
      </>
    );
  } else {
    row = (
      <>
        <ToolButton icon={blockType ? BLOCK_ICONS[blockType] : IconPlus} label={labels.turnInto} onPress={() => setPicking(true)} disabled={!blockType} />
        <View style={{ width: 1, alignSelf: "stretch", marginVertical: theme.space[2], backgroundColor: theme.color.divider }} />
        <ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ gap: theme.space[0.5], alignItems: "center" }}>
          {MARKS.map((type) => (
            type === "link"
              ? <ToolButton key={type} icon={MARK_ICONS.link} label={labels.marks.link} selected={active.link} disabled={!marksEnabled || !linkEnabled} onPress={props.onLinkOpen} />
              : <ToolButton key={type} icon={MARK_ICONS[type]} label={labels.marks[type]} selected={active[type]} disabled={!marksEnabled} onPress={() => props.onMark(type)} />
          ))}
          <ToolButton icon={IconArrowBackUp} label={labels.undo} onPress={props.onUndo} disabled={!canUndo} />
          <ToolButton icon={IconArrowForwardUp} label={labels.redo} onPress={props.onRedo} disabled={!canRedo} />
        </ScrollView>
        <ToolButton icon={IconKeyboardHide} label={labels.hideKeyboard} onPress={props.onHide} />
      </>
    );
  }

  return (
    <Portal layer={theme.layer.sticky}>
      <Animated.View
        pointerEvents={open ? "box-none" : "none"}
        // A press on the bar must not take focus from the block, or the keyboard would close.
        {...(WEB ? { onMouseDown: (event: { target: unknown; preventDefault(): void }) => { if ((event.target as { tagName?: string }).tagName !== "INPUT") event.preventDefault(); } } : null)}
        style={[{ position: "absolute", start: 0, end: 0, bottom: keyboard }, rise]}
      >
        <Surface
          role="navigation"
          flat
          accessibilityRole="toolbar"
          accessibilityLabel={labels.toolbar}
          style={{
            flexDirection: "row", alignItems: "center", gap: theme.space[1], minHeight: EDITOR.toolButton + 2 * theme.space[1.5],
            paddingVertical: theme.space[1.5], paddingHorizontal: theme.space[2], paddingBottom: theme.space[1.5] + (keyboard ? 0 : insets.bottom),
            borderWidth: 0, borderTopWidth: 1, borderTopColor: theme.color.borderSubtle,
          }}
        >
          {row}
        </Surface>
      </Animated.View>
    </Portal>
  );
}
