import { Fragment, createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, ScrollView, StyleSheet, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import IconArrowRight from "@tabler/icons-react-native/IconArrowRight";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import IconDots from "@tabler/icons-react-native/IconDots";
import IconHome from "@tabler/icons-react-native/IconHome";
import { BaseText, ContentStyleContext, ICON_BESIDE, Surface, controlText, innerRadius, readableText, useDirection, useReducedMotion, useTheme, type Theme } from "@virtari-packages/native-core";
import { Icon, type IconComponent } from "@virtari-packages/native-icons";
import { Overlay, Pressable, useAnchor, usePresence, type PressableProps } from "@virtari-packages/native-primitives";
import { composeHandlers, fadeTo, type ViewRef } from "@virtari-packages/native-utils";
import { AUTO_FOLD, BREADCRUMB_SIZES, LABEL_EMS, MENU_WIDTH, crumbPaint, type BreadcrumbSize, type BreadcrumbVariant } from "./Breadcrumb.tokens";

export type BreadcrumbSeparatorPreset = "chevron" | "slash" | "dot" | "arrow";

export interface BreadcrumbItemData {
  label: ReactNode;
  /** Handed to `onNavigate` on a press. */
  href?: string;
  onPress?: () => void;
  icon?: IconComponent;
}

interface BreadcrumbContextValue {
  size: BreadcrumbSize;
  variant: BreadcrumbVariant;
  separator: BreadcrumbSeparatorPreset;
  currentLabel: string;
  onNavigate?: (href: string) => void;
}
const BreadcrumbContext = createContext<BreadcrumbContextValue>({ size: "md", variant: "default", separator: "chevron", currentLabel: "current page" });

/** Whether an item that mounts now is one level deeper, and should slide out of the one before it. */
const ArrivalContext = createContext<{ current: boolean }>({ current: false });

const fontSize = (theme: Theme, size: BreadcrumbSize) => theme.type(BREADCRUMB_SIZES[size].text).fontSize;
const iconBeside = (text: (typeof BREADCRUMB_SIZES)[BreadcrumbSize]["text"]) => typeof text === "number" ? ICON_BESIDE.xs : ICON_BESIDE[text];

/* ── Root ── */

export interface BreadcrumbProps extends Omit<ViewProps, "ref" | "role"> {
  variant?: BreadcrumbVariant;
  size?: BreadcrumbSize;
  separator?: BreadcrumbSeparatorPreset;
  /** The trail. The last one is the current page. `children` are ignored with it. */
  items?: BreadcrumbItemData[];
  /** Longer trails fold their middle into a menu. 3 fits most phones. `auto` picks by the trail's own width: 3 under 480 points, 5 under 840, all above. */
  maxItems?: number | "auto";
  itemsBeforeCollapse?: number;
  itemsAfterCollapse?: number;
  /** Receives the `href` of a pressed item. */
  onNavigate?: (href: string) => void;
  /** Said after the last item's name. Default "current page". */
  currentLabel?: string;
  /** Name of the button for the folded items. Default "Show hidden navigation". */
  ellipsisLabel?: string;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Where a screen sits. The trail wraps when it does not fit one line. */
export function Breadcrumb({
  variant = "default", size = "md", separator = "chevron", items, maxItems, itemsBeforeCollapse = 1, itemsAfterCollapse = 1, onNavigate,
  currentLabel = "current page", ellipsisLabel, accessibilityLabel = "Breadcrumb", onLayout, children, ref, ...props
}: BreadcrumbProps) {
  // Until it is measured the window is the guess, which is right for a trail across the screen.
  const window = useWindowDimensions();
  const [measured, setMeasured] = useState<number | null>(null);
  const width = measured ?? window.width;
  const auto = maxItems === "auto";
  const max = !auto ? maxItems : width < AUTO_FOLD.three ? 3 : width < AUTO_FOLD.five ? 5 : undefined;
  const value = useMemo(() => ({ size, variant, separator, currentLabel, onNavigate }), [size, variant, separator, currentLabel, onNavigate]);
  return (
    <BreadcrumbContext.Provider value={value}>
      <View
        {...props}
        ref={ref}
        role="navigation"
        accessibilityLabel={accessibilityLabel}
        aria-label={accessibilityLabel}
        onLayout={auto ? composeHandlers(onLayout, (event: LayoutChangeEvent) => setMeasured(event.nativeEvent.layout.width)) : onLayout}
      >
        {items ? <BreadcrumbList>{trail(items, max, Math.max(0, itemsBeforeCollapse), Math.max(1, itemsAfterCollapse), ellipsisLabel)}</BreadcrumbList> : children}
      </View>
    </BreadcrumbContext.Provider>
  );
}

function trail(items: BreadcrumbItemData[], max: number | undefined, before: number, after: number, ellipsisLabel?: string) {
  const fold = max !== undefined && items.length > max && before + after < items.length;
  const shown = items.map((item, index) => ({ item, index })).filter(({ index }) => !fold || index < before || index >= items.length - after);
  const parts = shown.map(({ item, index }) => ({ key: `${index}-${item.href ?? readableText(item.label)}`, node: <Crumb item={item} last={index === items.length - 1} /> }));
  if (fold) parts.splice(before, 0, { key: "more", node: <BreadcrumbEllipsis items={items.slice(before, items.length - after)} label={ellipsisLabel} /> });
  // The separator belongs to the item after it, so a line never ends with one that points at nothing.
  return parts.map(({ key, node }, index) => <BreadcrumbItem key={key}>{index ? <BreadcrumbSeparator /> : null}{node}</BreadcrumbItem>);
}

function Crumb({ item, last }: { item: BreadcrumbItemData; last: boolean }) {
  const content = <>{item.icon ? <Icon icon={item.icon} /> : null}{item.label}</>;
  if (last) return <BreadcrumbPage>{content}</BreadcrumbPage>;
  if (!item.href && !item.onPress) return <Pill kind="text">{content}</Pill>;
  return <BreadcrumbLink href={item.href} onPress={item.onPress}>{content}</BreadcrumbLink>;
}

/* ── List and item ── */

export interface BreadcrumbListProps extends Omit<ViewProps, "ref" | "role"> { ref?: Ref<ViewRef> }

export function BreadcrumbList({ style, children, ref, ...props }: BreadcrumbListProps) {
  const { size } = useContext(BreadcrumbContext);
  const deeper = useRef(false);
  useEffect(() => { deeper.current = true; }, []);
  return (
    <ArrivalContext.Provider value={deeper}>
      <View {...props} ref={ref} role="list" style={[styles.list, { columnGap: BREADCRUMB_SIZES[size].gap, rowGap: 2 }, style]}>{children}</View>
    </ArrivalContext.Provider>
  );
}

export interface BreadcrumbItemProps extends Omit<ViewProps, "ref" | "role"> { ref?: Ref<ViewRef> }

export function BreadcrumbItem({ style, children, ref, ...props }: BreadcrumbItemProps) {
  const { size } = useContext(BreadcrumbContext);
  const reduced = useReducedMotion();
  const sign = useDirection() === "rtl" ? -1 : 1;
  const [arrives] = useState(useContext(ArrivalContext).current);
  const here = useSharedValue(arrives ? 0 : 1);
  useEffect(() => { here.value = fadeTo(1, "slow", "swift", reduced); }, [here, reduced]);
  const motion = useAnimatedStyle(() => ({ opacity: here.value, transform: [{ translateX: reduced ? 0 : -8 * sign * (1 - here.value) }] }));
  return <Animated.View {...props} ref={ref} role="listitem" style={[styles.item, { gap: BREADCRUMB_SIZES[size].gap }, motion, style]}>{children}</Animated.View>;
}

/* ── What a crumb looks like ── */

function useCrumb(kind: "link" | "page" | "text", pressed = false) {
  const theme = useTheme();
  const { size, variant } = useContext(BreadcrumbContext);
  const metrics = BREADCRUMB_SIZES[size];
  const paint = crumbPaint(theme, variant, kind, pressed);
  const text = theme.type(metrics.text, kind === "page" ? "medium" : "normal");
  return {
    box: [
      styles.item,
      { gap: theme.space[1], borderRadius: paint.framed ? theme.radius.breadcrumbItem : 0, backgroundColor: paint.background },
      paint.framed ? { paddingHorizontal: theme.space[metrics.inline], paddingVertical: metrics.block } : null,
    ],
    // Hover does not exist on touch, so an underline that marks links is always there.
    content: { color: paint.ink, ownsIcons: true, iconSize: iconBeside(metrics.text), text: [text, { maxWidth: text.fontSize * LABEL_EMS }, variant === "underline" && kind === "link" ? styles.underline : null] },
  };
}

function Inside({ kind, pressed, children }: { kind: "link" | "page" | "text"; pressed?: boolean; children?: ReactNode }) {
  const { content } = useCrumb(kind, pressed);
  return <ContentStyleContext.Provider value={content}>{controlText(children, { numberOfLines: 1 })}</ContentStyleContext.Provider>;
}

function Pill({ kind, children, style, ...props }: ViewProps & { kind: "page" | "text"; ref?: Ref<ViewRef> }) {
  return <View {...props} style={[useCrumb(kind).box, style]}><Inside kind={kind}>{children}</Inside></View>;
}

export interface BreadcrumbLinkProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius"> {
  href?: string;
  children?: ReactNode;
}

/** A step back up. For a router's own link, wrap this one: `<Link href="/a" asChild><BreadcrumbLink>…</BreadcrumbLink></Link>`. */
export function BreadcrumbLink({ href, onPress, style, children, asChild, ...props }: BreadcrumbLinkProps) {
  const theme = useTheme();
  const { onNavigate } = useContext(BreadcrumbContext);
  const rest = useCrumb("link").box, down = useCrumb("link", true).box;
  return (
    <Pressable
      accessibilityRole="link"
      {...props}
      asChild={asChild}
      radius={theme.radius.breadcrumbItem}
      onPress={(event) => {
        onPress?.(event);
        if (href && !event?.defaultPrevented) onNavigate?.(href);
      }}
      style={(state) => [state.pressed || state.hovered ? down : rest, typeof style === "function" ? style(state) : style]}
    >
      {asChild ? children : (state) => <Inside kind="link" pressed={state.pressed || state.hovered}>{children}</Inside>}
    </Pressable>
  );
}

export interface BreadcrumbPageProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }

/** The current page. */
export function BreadcrumbPage({ children, ...props }: BreadcrumbPageProps) {
  const { currentLabel } = useContext(BreadcrumbContext);
  const web = Platform.OS === "web";
  return (
    <Pill
      accessible={!web}
      accessibilityLabel={web ? undefined : [readableText(children), currentLabel].filter(Boolean).join(", ")}
      {...(web ? { "aria-current": "page" } : null)}
      {...props}
      kind="page"
    >
      {children}
    </Pill>
  );
}

/* ── Separator ── */

export interface BreadcrumbSeparatorProps extends Omit<ViewProps, "ref"> {
  preset?: BreadcrumbSeparatorPreset;
  /** Your own mark, in place of the preset. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function BreadcrumbSeparator({ preset, children, ref, ...props }: BreadcrumbSeparatorProps) {
  const theme = useTheme();
  const { size, separator } = useContext(BreadcrumbContext);
  const kind = preset ?? separator;
  const px = fontSize(theme, size);
  const color = theme.color.iconSubtle;
  const value = useMemo(() => ({ color, iconSize: px, text: theme.type(BREADCRUMB_SIZES[size].text) }), [color, px, theme, size]);
  return (
    <View {...props} ref={ref} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <ContentStyleContext.Provider value={value}>
        {children != null ? controlText(children)
          : kind === "slash" ? <BaseText>/</BaseText>
          : kind === "dot" ? <View style={{ width: 4, height: 4, borderRadius: 2, marginHorizontal: 2, backgroundColor: color }} />
          : <Icon icon={kind === "arrow" ? IconArrowRight : IconChevronRight} directional stroke={1.75} />}
      </ContentStyleContext.Provider>
    </View>
  );
}

/* ── Folded items ── */

export interface BreadcrumbEllipsisProps {
  /** What the menu lists. Without it this is three dots that mean "more", hidden from screen readers. */
  items?: BreadcrumbItemData[];
  /** Name of the button. Default "Show hidden navigation". */
  label?: string;
}

export function BreadcrumbEllipsis({ items, label = "Show hidden navigation" }: BreadcrumbEllipsisProps) {
  const theme = useTheme();
  const crumbs = useContext(BreadcrumbContext);
  const px = fontSize(theme, crumbs.size);
  const [open, setOpen] = useState(false);
  const anchor = useAnchor({ open, matchWidth: false });
  const { mounted, progress, opacity } = usePresence(open, { spring: "slide", exit: 120, ready: anchor.ready });
  const motion = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: 0.92 + 0.08 * progress.value }] }));
  const dots = <Icon icon={IconDots} size={iconBeside(BREADCRUMB_SIZES[crumbs.size].text)} color="muted" stroke={1.75} />;
  if (!items?.length) return dots;
  const go = (item: BreadcrumbItemData) => (_: GestureResponderEvent) => {
    setOpen(false);
    item.onPress?.();
    if (item.href) crumbs.onNavigate?.(item.href);
  };
  return (
    <>
      <Pressable
        ref={anchor.triggerRef}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ expanded: open }}
        {...(Platform.OS === "web" ? { "aria-expanded": open, "aria-haspopup": "menu" } : null)}
        scale="icon"
        radius={theme.radius.breadcrumbItem}
        onPress={() => setOpen(true)}
        style={(state) => ({ minWidth: 28, minHeight: 28, alignItems: "center", justifyContent: "center", backgroundColor: open || state.pressed || state.hovered ? theme.color.active : "transparent" })}
      >
        {dots}
      </Pressable>
      {mounted ? (
        <Overlay open={open} onDismiss={() => setOpen(false)} modal layer={theme.layer.dropdown} triggerRef={anchor.triggerRef}>
          <Animated.View onLayout={anchor.onContentLayout} style={[anchor.style, { minWidth: MENU_WIDTH }, motion]}>
            <Surface role="overlay" radius={theme.radius.surface} style={{ flexShrink: 1 }}>
              <ScrollView role="menu" aria-label={label} style={{ flexShrink: 1, flexGrow: 0 }} contentContainerStyle={{ padding: theme.space[1.5] }} bounces={false}>
                {items.map((item, index) => (
                  <Pressable
                    key={index}
                    accessibilityRole="menuitem"
                    disabled={!item.href && !item.onPress}
                    radius={innerRadius(theme.radius.surface, theme.space[1.5])}
                    ringInset
                    onPress={go(item)}
                    style={(state) => ({
                      flexDirection: "row", alignItems: "center", gap: theme.spacing.gapIcon, minHeight: theme.size.md, paddingHorizontal: theme.space[3],
                      backgroundColor: state.pressed || state.hovered ? theme.color.active : "transparent",
                    })}
                  >
                    <ContentStyleContext.Provider value={{ color: item.href || item.onPress ? theme.color.text : theme.color.textDisabled, ownsIcons: true, iconSize: ICON_BESIDE.sm, text: theme.type("sm") }}>
                      {item.icon ? <Icon icon={item.icon} /> : null}
                      {controlText(item.label, { style: styles.shrink })}
                    </ContentStyleContext.Provider>
                  </Pressable>
                ))}
              </ScrollView>
            </Surface>
          </Animated.View>
        </Overlay>
      ) : null}
    </>
  );
}

/* ── Home ── */

export interface BreadcrumbHomeProps extends Omit<BreadcrumbLinkProps, "asChild"> {
  /** Spoken name. Default "Home". */
  label?: string;
}

/** A house, for the first step. Children add words beside it. */
export function BreadcrumbHome({ href = "/", label = "Home", children, ...props }: BreadcrumbHomeProps) {
  return <BreadcrumbLink href={href} accessibilityLabel={children ? undefined : label} {...props}><Icon icon={IconHome} stroke={1.75} />{children}</BreadcrumbLink>;
}

const styles = StyleSheet.create({
  list: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  item: { flexDirection: "row", alignItems: "center", maxWidth: "100%" },
  underline: { textDecorationLine: "underline" },
  shrink: { flexShrink: 1 },
});
