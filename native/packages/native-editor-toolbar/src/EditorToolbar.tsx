import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import IconChevronLeft from "@tabler/icons-react-native/IconChevronLeft";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import IconKeyboardHide from "@tabler/icons-react-native/IconKeyboardHide";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, ContentStyleContext, CornerInside, Portal, Surface, useCorner, useDirection, useItemCorner, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Pressable, useDismissKey, useKeyboardInset, usePresence, useWindowClass } from "@virtari-packages/native-primitives";
import { Tooltip, TooltipContent, TooltipTrigger } from "@virtari-packages/native-tooltip";
import { fadeTo, springTo, useEvent, type ScrollViewRef } from "@virtari-packages/native-utils";
import { TOOLBAR, toolSize } from "./EditorToolbar.tokens";
import { EDITOR_TOOLBAR_LABELS, type EditorToolbarLabels } from "./labels";
import type { ToolbarGroup, ToolbarItem, ToolbarSuggestion } from "./types";

const WEB = Platform.OS === "web";

/* What every open bar covers, so a scroller anywhere in the app can make room without a prop passed down. */
const covers = new Map<string, number>();
const listeners = new Set<() => void>();
let covered = 0;
function publish(id: string, points: number) {
  if (points > 0) covers.set(id, points);
  else covers.delete(id);
  const next = Math.max(0, ...covers.values());
  if (next === covered) return;
  covered = next;
  listeners.forEach((listener) => listener());
}
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };

/** Points of the bottom that an open `keyboard` bar and the keyboard cover. 0 when there is none. */
export function useToolbarInset(): number {
  return useSyncExternalStore(subscribe, () => covered, () => 0);
}

export interface EditorToolbarProps {
  open: boolean;
  groups: ToolbarGroup[];
  /** `keyboard` floats on the docked keyboard, or on the bottom safe area without one. `top` is drawn in place, above the document. Default `keyboard`. */
  placement?: "keyboard" | "top";
  /** Replaces the tools with one row, such as `ToolbarLinkEntry`. */
  entry?: ReactNode;
  /** Rows offered while typing `/` or `@`. Null or undefined shows no list; an empty array shows `suggestionsEmpty`. */
  suggestions?: ToolbarSuggestion[] | null;
  onSuggestion?: (key: string) => void;
  /** Spoken name of the list. */
  suggestionsLabel?: string;
  /** Shown when `suggestions` is empty. Without it an empty list is hidden. */
  suggestionsEmpty?: string;
  /** Adds the hide-keyboard button, on the `keyboard` placement. */
  onHide?: () => void;
  /** How many points of the bottom the bar and the keyboard cover. 0 for `top` and when closed. */
  onInsetChange?: (points: number) => void;
  labels?: Partial<EditorToolbarLabels>;
  testID?: string;
}

interface ToolProps {
  id: string;
  icon: IconComponent;
  label: string;
  size: number;
  selected?: boolean;
  /** Set on a tool that opens a panel. */
  expanded?: boolean;
  swatch?: string;
  disabled?: boolean;
  /** The one tool the Tab key lands on. Arrow keys move between the others. */
  tabbable: boolean;
  tipSide: "top" | "bottom";
  onPress: () => void;
  onFocus: () => void;
}

function Tool({ id, icon, label, size, selected, expanded, swatch, disabled, tabbable, tipSide, onPress, onFocus }: ToolProps) {
  const theme = useTheme();
  const [tip, setTip] = useState(false);
  // A held finger also opens a tooltip. In a browser its layer would take the next tap and with it the focus of the text.
  const pointing = useRef(false);
  const ink = selected ? theme.color.primaryText : theme.color.text;
  return (
    <Tooltip open={tip} onOpenChange={(next) => setTip(next && (!WEB || pointing.current))}>
      <TooltipTrigger asChild>
        <Pressable
          nativeID={id}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ ...(selected === undefined ? null : { selected }), ...(expanded === undefined ? null : { expanded }) }}
          aria-pressed={WEB && expanded === undefined ? selected : undefined}
          // React Native Web reads the aria props, not accessibilityState.
          aria-expanded={WEB ? expanded : undefined}
          aria-haspopup={WEB && expanded !== undefined ? true : undefined}
          disabled={disabled}
          {...(WEB ? { tabIndex: tabbable ? 0 : -1 } : null)}
          onPress={onPress}
          onHoverIn={() => { pointing.current = true; }}
          onHoverOut={() => { pointing.current = false; }}
          onFocus={() => { pointing.current = true; onFocus(); }}
          onBlur={() => { pointing.current = false; }}
          scale="icon"
          light={ink}
          radius={theme.radius.action}
          ringInset
          style={({ pressed, hovered }) => ({
            width: size, height: size, alignItems: "center", justifyContent: "center",
            backgroundColor: selected ? theme.color.primaryBg : expanded ? theme.color.surfaceActive : pressed || hovered ? theme.color.surfaceHover : "transparent",
            opacity: disabled ? theme.opacity.disabled : 1,
          })}
        >
          <ContentStyleContext.Provider value={{ color: ink, iconSize: TOOLBAR.icon }}><Icon icon={icon} /></ContentStyleContext.Provider>
          {swatch ? <View style={{ width: TOOLBAR.swatchBar.width, height: TOOLBAR.swatchBar.height, borderRadius: theme.radius.full, backgroundColor: swatch, boxShadow: `0px 0px 0px 1px ${theme.color.divider}` }} /> : null}
        </Pressable>
      </TooltipTrigger>
      <TooltipContent side={tipSide}>{label}</TooltipContent>
    </Tooltip>
  );
}

interface TrayProps {
  open: boolean;
  nativeID: string;
  /** The bar grows upwards from the keyboard, or downwards under a bar at the top. */
  grows: "up" | "down";
  maxHeight: number;
  onHeight: (points: number) => void;
  children: ReactNode;
}

/** The room next to the tools that a panel or the suggestions open in. Its height follows the content on a spring. */
function Tray({ open, nativeID, grows, maxHeight, onHeight, children }: TrayProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const { mounted, opacity } = usePresence(open, { exit: TOOLBAR.exit });
  const height = useSharedValue(0);
  const content = useRef(0);
  // What it held stays while it closes.
  const last = useRef<ReactNode>(null);
  if (open) last.current = children;
  useEffect(() => {
    height.value = open ? springTo(content.current, "slide", reduced) : fadeTo(0, reduced ? 0 : TOOLBAR.exit);
    onHeight(open ? content.current : 0);
  // The measured height arrives through `layout`.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, reduced]);
  const layout = (event: LayoutChangeEvent) => {
    content.current = event.nativeEvent.layout.height;
    if (!open) return;
    height.value = springTo(content.current, "slide", reduced);
    onHeight(content.current);
  };
  const clip = useAnimatedStyle(() => ({ height: height.value, opacity: opacity.value }));
  if (!mounted) return null;
  const pad = theme.space[2];
  return (
    <Animated.View
      nativeID={nativeID}
      style={[styles.clip, clip]}
      aria-hidden={!open || undefined}
      importantForAccessibility={open ? "auto" : "no-hide-descendants"}
      accessibilityElementsHidden={!open}
      pointerEvents={open ? "auto" : "none"}
    >
      {/* Out of the flow, so the clip's height never squeezes what is being measured. */}
      <View style={[styles.measured, grows === "up" ? styles.fromBottom : styles.fromTop]} onLayout={layout}>
        <ScrollView
          keyboardShouldPersistTaps="always"
          nestedScrollEnabled
          showsVerticalScrollIndicator
          style={{ maxHeight }}
          contentContainerStyle={{ paddingHorizontal: pad, paddingTop: grows === "up" ? pad : 0, paddingBottom: grows === "up" ? 0 : pad }}
        >
          {open ? children : last.current}
        </ScrollView>
      </View>
    </Animated.View>
  );
}

interface SuggestionsProps {
  items: ToolbarSuggestion[];
  label: string;
  empty?: string;
  /** One row that scrolls sideways, for a window too low for a list. */
  chips: boolean;
  onPick: (key: string) => void;
}

function Suggestions({ items, label, empty, chips, onPick }: SuggestionsProps) {
  const theme = useTheme();
  const corner = useItemCorner(theme.space[2], theme.radius.navItem);
  const rows = items.map((item) => (
    <Pressable
      key={item.key}
      accessibilityRole="button"
      accessibilityLabel={item.label}
      accessibilityHint={item.description}
      onPress={() => onPick(item.key)}
      scale={chips ? "control" : "wide"}
      light={theme.color.text}
      radius={chips ? theme.radius.navItem : corner}
      ringInset
      style={({ pressed, hovered }) => ({
        flexDirection: "row", alignItems: "center", gap: chips ? theme.space[2] : theme.space[3], minHeight: theme.targetMin,
        paddingVertical: theme.space[1], paddingHorizontal: theme.space[3],
        backgroundColor: pressed ? theme.color.surfaceActive : hovered || chips ? theme.color.surfaceHover : "transparent",
      })}
    >
      <ContentStyleContext.Provider value={{ color: theme.color.text, iconSize: TOOLBAR.icon }}>
        {item.leading ?? (item.icon ? <Icon icon={item.icon} /> : null)}
      </ContentStyleContext.Provider>
      <View style={{ flexShrink: 1 }}>
        <BaseText style={[theme.type("sm", "medium"), { color: theme.color.text }]}>{item.label}</BaseText>
        {!chips && item.description ? <BaseText style={[theme.type("xs"), { color: theme.color.textMuted }]}>{item.description}</BaseText> : null}
      </View>
    </Pressable>
  ));
  const nothing = items.length ? null : (
    <View style={{ minHeight: theme.targetMin, justifyContent: "center", paddingHorizontal: theme.space[3] }}>
      <BaseText style={[theme.type("sm"), { color: theme.color.textMuted }]}>{empty}</BaseText>
    </View>
  );
  if (chips && items.length) {
    return (
      <ScrollView horizontal keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} role="group" aria-label={label} accessibilityLabel={label} contentContainerStyle={{ gap: theme.space[1], alignItems: "center" }}>
        {rows}
      </ScrollView>
    );
  }
  return <View role="group" aria-label={label} accessibilityLabel={label} style={{ gap: theme.space[0.5] }}>{rows}{nothing}</View>;
}

/**
 * The formatting bar of an editor: groups of tools, a panel that opens from a tool,
 * a list of suggestions, or one row such as a link field. Pressing it never takes
 * the focus from the text, so the keyboard stays up.
 */
export function EditorToolbar({
  open, groups, placement = "keyboard", entry, suggestions, onSuggestion, suggestionsLabel, suggestionsEmpty, onHide, onInsetChange, labels: ownLabels, testID,
}: EditorToolbarProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const safe = useSafeAreaInsets();
  const windowClass = useWindowClass();
  const labels = { ...EDITOR_TOOLBAR_LABELS, ...ownLabels };
  const docked = placement === "keyboard";
  // Above the text it stands inside the frame of the editor.
  const corner = useCorner(theme.radius.card);
  const presence = usePresence(open, { spring: "slide", exit: TOOLBAR.exit });
  const mounted = docked ? presence.mounted : open;
  const keyboard = useKeyboardInset(docked && mounted);
  const id = useId();
  const [panel, setPanel] = useState<string | null>(null);
  const [rove, setRove] = useState<string | null>(null);
  const [width, setWidth] = useState(0);
  const [barHeight, setBarHeight] = useState(0);
  const [trayHeight, setTrayHeight] = useState(0);
  const [edges, setEdges] = useState({ back: false, forward: false });
  const scroller = useRef<ScrollViewRef>(null);
  const scroll = useRef({ x: 0, view: 0, content: 0 });

  const items = groups.flatMap((group) => group.items);
  const menu = items.find((item) => item.type === "menu" && item.key === panel && !item.disabled);
  const hasEntry = entry !== undefined && entry !== null && entry !== false;
  const listed = !hasEntry && suggestions != null && (suggestions.length > 0 || Boolean(suggestionsEmpty));
  useEffect(() => { if (!open || hasEntry || listed) setPanel(null); }, [open, hasEntry, listed]);

  const closePanel = useEvent(() => {
    if (WEB && panel !== null) {
      // Focus that was inside the panel goes back to the tool that opened it.
      const tray = document.getElementById(`${id}tray`);
      if (tray?.contains(document.activeElement)) document.getElementById(`${id}-${panel}`)?.focus();
    }
    setPanel(null);
  });
  // Android back and Escape close the panel first, and only then reach whatever is behind.
  useDismissKey(open && menu !== undefined, closePanel);

  const wide = width >= TOOLBAR.wideFrom;
  const short = windowClass.short;
  const tool = toolSize(theme, short);
  const pad = short ? theme.space[1] : theme.space[1.5];
  // In the page and with room, groups wrap and nothing scrolls. Above the keyboard the bar stays one row.
  const wraps = !docked && wide;
  const lift = wide ? theme.space[2] : 0;
  const bottomSafe = keyboard.inset ? 0 : safe.bottom;
  const room = docked ? windowClass.height - keyboard.inset - bottomSafe - lift - safe.top - barHeight - theme.space[4] : windowClass.height / 2;
  const trayMax = Math.max(TOOLBAR.panelMin, Math.min(TOOLBAR.panelMax, room));
  const chips = short && Boolean(suggestions?.length);

  const cover = docked && open ? keyboard.inset + bottomSafe + lift + barHeight + trayHeight : 0;
  const report = useEvent(onInsetChange);
  useEffect(() => { publish(id, cover); report(cover); }, [id, cover, report]);
  useEffect(() => () => publish(id, 0), [id]);

  const count = suggestions?.length ?? 0;
  const spoken = !listed ? "" : count ? labels.suggestionsCount.replace("{count}", String(count)) : suggestionsEmpty ?? "";
  useEffect(() => { if (spoken && !WEB) AccessibilityInfo.announceForAccessibility(spoken); }, [spoken]);

  const bottom = useSharedValue(0);
  useEffect(() => { bottom.value = fadeTo(keyboard.inset, reduced ? 0 : keyboard.duration); }, [bottom, keyboard.inset, keyboard.duration, reduced]);
  const rise = useAnimatedStyle(() => ({ bottom: bottom.value, opacity: presence.opacity.value, transform: [{ translateY: (1 - presence.progress.value) * TOOLBAR.rise }] }));

  if (!mounted) return null;

  const sync = () => {
    const { x, view, content } = scroll.current;
    const max = content - view;
    const next = { back: max > 1 && Math.abs(x) > 4, forward: max > 1 && Math.abs(x) < max - 4 };
    setEdges((now) => (now.back === next.back && now.forward === next.forward ? now : next));
  };
  const page = (direction: 1 | -1) => {
    const { x, view, content } = scroll.current;
    const to = Math.max(0, Math.min(content - view, Math.abs(x) + direction * view * 0.8));
    // A browser counts a right-to-left row down from zero.
    scroller.current?.scrollTo({ x: WEB && rtl ? -to : to, animated: !reduced });
  };

  const end = menu ? { icon: IconX, label: labels.close, onPress: closePanel } : docked && onHide ? { icon: IconKeyboardHide, label: labels.hideKeyboard, onPress: onHide } : null;
  const reachable = [...items.filter((item) => !item.disabled).map((item) => item.key), ...(end ? ["end"] : [])];
  const tabStop = rove !== null && reachable.includes(rove) ? rove : reachable[0];
  const tipSide = docked ? "top" : "bottom";
  const button = (item: ToolbarItem) => (
    <Tool
      key={item.key}
      id={`${id}-${item.key}`}
      icon={item.icon}
      label={item.label}
      size={tool}
      selected={item.selected}
      expanded={item.type === "menu" ? item.key === panel : undefined}
      swatch={item.type === "menu" ? item.swatch : undefined}
      disabled={item.disabled}
      tabbable={item.key === tabStop}
      tipSide={tipSide}
      onFocus={() => setRove(item.key)}
      onPress={item.type === "menu" ? () => { if (item.key === panel) closePanel(); else setPanel(item.key); } : item.onPress}
    />
  );
  // Each group brings the line before it. The row reaches out by one line at the start and cuts it off, so no wrapped row opens or ends with a line.
  const lead = 1 + theme.space[1];
  const tools = groups.filter((group) => group.items.length).map((group) => (
    <View key={group.key} style={{ flexDirection: "row", alignItems: "center", gap: theme.space[1] }}>
      <View style={{ width: 1, height: tool / 2, backgroundColor: theme.color.divider }} />
      <View role="group" aria-label={group.label} accessibilityLabel={group.label} style={{ flexDirection: "row", alignItems: "center", gap: theme.space[0.5] }}>
        {group.items.map(button)}
      </View>
    </View>
  ));

  // Arrow keys move between the tools, as in any toolbar. Tab leaves it.
  const arrows = (event: { key?: string; nativeEvent?: { key?: string }; currentTarget: unknown; preventDefault(): void }) => {
    const key = event.nativeEvent?.key ?? event.key;
    const step = key === "ArrowRight" ? (rtl ? -1 : 1) : key === "ArrowLeft" ? (rtl ? 1 : -1) : 0;
    if (!step && key !== "Home" && key !== "End") return;
    const all = [...(event.currentTarget as HTMLElement).querySelectorAll<HTMLElement>(`[id^="${id}-"]`)].filter((node) => node.getAttribute("aria-disabled") !== "true" && !(node as HTMLButtonElement).disabled);
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    event.preventDefault();
    all[key === "Home" ? 0 : key === "End" ? all.length - 1 : (at + step + all.length) % all.length]?.focus();
  };
  // A press on the bar must not take focus from the text, or the keyboard would close.
  const keepFocus = WEB ? { onMouseDown: (event: { target: unknown; preventDefault(): void }) => { if (!/^(INPUT|TEXTAREA|SELECT)$/.test((event.target as { tagName?: string }).tagName ?? "")) event.preventDefault(); } } : null;
  const chevron = (direction: 1 | -1) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction > 0 ? labels.more : labels.back}
      {...(WEB ? { tabIndex: -1 as const } : null)}
      onPress={() => page(direction)}
      radius={theme.radius.full}
      ringInset
      style={({ pressed, hovered }) => [
        styles.edge, direction > 0 ? { end: 0 } : { start: 0 },
        { width: TOOLBAR.chevron, borderRadius: theme.radius.full, borderWidth: 1, borderColor: theme.color.divider, backgroundColor: pressed || hovered ? theme.color.surfaceContainerHigh : theme.color.surfaceContainer },
      ]}
    >
      <ContentStyleContext.Provider value={{ color: theme.color.text, iconSize: TOOLBAR.chevronIcon }}><Icon icon={direction > 0 ? IconChevronRight : IconChevronLeft} directional /></ContentStyleContext.Provider>
    </Pressable>
  );

  const row = hasEntry ? entry : (
    <>
      {wraps ? (
        <View style={{ flex: 1, overflow: "hidden" }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: theme.space[1], marginStart: -lead }}>{tools}</View>
        </View>
      ) : (
        <View style={styles.fill}>
          <ScrollView
            ref={scroller}
            horizontal
            keyboardShouldPersistTaps="always"
            showsHorizontalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={(event: NativeSyntheticEvent<NativeScrollEvent>) => { scroll.current.x = event.nativeEvent.contentOffset.x; sync(); }}
            onLayout={(event) => { scroll.current.view = event.nativeEvent.layout.width; sync(); }}
            onContentSizeChange={(contentWidth) => { scroll.current.content = contentWidth; sync(); }}
            contentContainerStyle={{ flexGrow: 1, alignItems: "center", justifyContent: wide ? "center" : "flex-start", gap: theme.space[1], marginStart: -lead }}
          >
            {tools}
          </ScrollView>
          {edges.back ? chevron(-1) : null}
          {edges.forward ? chevron(1) : null}
        </View>
      )}
      {end ? <Tool id={`${id}-end`} icon={end.icon} label={end.label} size={tool} tabbable={tabStop === "end"} tipSide={tipSide} onFocus={() => setRove("end")} onPress={end.onPress} /> : null}
    </>
  );

  const body = (
    <View style={{ flexDirection: docked ? "column-reverse" : "column" }}>
      <View
        role="toolbar"
        aria-label={labels.toolbar}
        accessibilityLabel={labels.toolbar}
        onLayout={(event) => setBarHeight(event.nativeEvent.layout.height)}
        {...(WEB ? ({ onKeyDown: arrows } as ViewProps) : null)}
        style={{ flexDirection: "row", alignItems: "center", gap: theme.space[1], minHeight: tool + 2 * pad, paddingVertical: pad, paddingHorizontal: theme.space[2] }}
      >
        {row}
      </View>
      <Tray open={!hasEntry && (menu !== undefined || listed)} nativeID={`${id}tray`} grows={docked ? "up" : "down"} maxHeight={menu ? trayMax : Math.min(trayMax, TOOLBAR.suggestionRows * theme.size.lg)} onHeight={setTrayHeight}>
        {menu?.type === "menu" ? menu.panel(closePanel) : listed ? (
          <Suggestions items={suggestions ?? []} label={suggestionsLabel ?? labels.suggestions} empty={suggestionsEmpty} chips={chips} onPick={(key) => onSuggestion?.(key)} />
        ) : null}
      </Tray>
      {WEB ? <View aria-live="polite" style={styles.spoken}><BaseText>{spoken}</BaseText></View> : null}
    </View>
  );

  if (!docked) {
    return (
      <Surface role="navigation" flat radius={corner} testID={testID} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} {...keepFocus}>
        <CornerInside outer={corner} gap={theme.space[2]}>{body}</CornerInside>
      </Surface>
    );
  }
  // Safe areas are physical: a notch is on the left whichever way the text runs.
  const gutter = wide ? theme.space[3] : 0;
  const sides = { paddingLeft: Math.max(gutter, safe.left), paddingRight: Math.max(gutter, safe.right) };
  return (
    <Portal layer={theme.layer.sticky}>
      <Animated.View pointerEvents={open ? "box-none" : "none"} onLayout={(event) => setWidth(event.nativeEvent.layout.width)} {...keepFocus} style={[styles.dock, rise]}>
        {wide ? (
          <View pointerEvents="box-none" style={[sides, { alignItems: "center", paddingBottom: lift + bottomSafe }]}>
            <Surface role="navigation" radius={theme.radius.card} testID={testID} style={{ width: "100%", maxWidth: theme.layout.containerWidthMd }}><CornerInside outer={theme.radius.card} gap={theme.space[2]}>{body}</CornerInside></Surface>
          </View>
        ) : (
          <Surface role="navigation" flat flush testID={testID} style={[sides, { paddingBottom: bottomSafe, borderTopWidth: 1, borderTopColor: theme.color.borderSubtle }]}>{body}</Surface>
        )}
      </Animated.View>
    </Portal>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  dock: { position: "absolute", start: 0, end: 0 },
  clip: { overflow: "hidden" },
  measured: { position: "absolute", start: 0, end: 0 },
  fromTop: { top: 0 },
  fromBottom: { bottom: 0 },
  edge: { position: "absolute", top: 0, bottom: 0, alignItems: "center", justifyContent: "center" },
  // Read by screen readers in a browser, seen by no one.
  spoken: { position: "absolute", width: 1, height: 1, overflow: "hidden", opacity: 0 },
});
