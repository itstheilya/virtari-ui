import { createContext, useContext, useEffect, useMemo, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type ViewProps } from "react-native";
import Animated, { clamp, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { BaseText, ContentStyleContext, controlText, useDirection, useReducedMotion, useTheme, type BaseTextProps } from "@virtari-packages/native-core";
import { Heading, type HeadingLevel, type HeadingProps } from "@virtari-packages/native-text";
import { fadeTo, springTo, type ViewRef } from "@virtari-packages/native-utils";
import { useHeader, useRowHeight, type HeaderSlot } from "./Header";
import { HEADER_HEIGHTS, headerFill, headerGap, headerGutter, headerWidth, type HeaderBackground, type HeaderGap, type HeaderGutter, type HeaderHeight, type HeaderWidth } from "./Header.tokens";

/**
 * What a row does while the page scrolls. `none` scrolls away with it, `always`
 * stays, `smart` leaves on the way down and returns on the way up, `collapse`
 * folds up past a point. Without `scroll` on the `Header` every row stays.
 */
export type HeaderStickyMode = "none" | "always" | "smart" | "collapse";

const RowContext = createContext<{ gap: number; center: boolean; side: number; report: (side: "start" | "end", width: number) => void } | null>(null);

export interface HeaderRowProps extends Omit<ViewProps, "ref"> {
  slot: Exclude<HeaderSlot, "title">;
  /** Default `none`, as on the web. */
  sticky?: HeaderStickyMode;
  /** Keeps the middle section in the centre of the row, however wide the ends are. */
  center?: boolean;
  /** Paints over the header's surface. */
  background?: HeaderBackground;
  /** Default `sm`, 16 points. */
  gutter?: HeaderGutter;
  /** Widest the content gets. Default `xl`. */
  width?: HeaderWidth;
  gap?: HeaderGap;
  /** Default `md`, 56 points, and `sm`, 48 points, in a window under 480 points high. */
  height?: HeaderHeight;
  /** Exact least height. Wins over `height`. */
  minHeight?: number;
  /** `false` lets the content run the full width. */
  contained?: boolean;
  /** Scroll distance at which `collapse` folds. Defaults to the row's own height. */
  collapseAt?: number;
  /** Points of scroll in one direction before `smart` reacts. Default 4. */
  smartThreshold?: number;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** How much of the row is drawn, 0 to 1, and whether it has gone completely. */
function useSticky(mode: HeaderStickyMode, height: number, before: number, collapseAt: number, threshold: number) {
  const { scroll } = useHeader("HeaderRow");
  const y = scroll?.y;
  const reduced = useReducedMotion();
  const away = useSharedValue(0), last = useSharedValue(0), out = useSharedValue(false);
  useAnimatedReaction(() => y?.value ?? 0, (now, previous) => {
    if (previous === null || !y || (mode !== "smart" && mode !== "collapse")) return;
    let next = out.value;
    if (mode === "collapse") next = now > collapseAt;
    else if (now <= height) next = false;
    else if (now - last.value > threshold) next = true;
    else if (last.value - now > threshold) next = false;
    else return;
    last.value = now;
    if (next === out.value) return;
    out.value = next;
    away.value = next ? fadeTo(1, reduced ? 0 : 250, "fluid") : springTo(0, "settle", reduced);
  });
  const shown = useDerivedValue(() => {
    if (!y || mode === "always") return 1;
    if (mode === "none") return height > 0 ? 1 - clamp((y.value - before) / height, 0, 1) : 1;
    return 1 - Math.max(0, away.value);
  });
  const [gone, setGone] = useState(false);
  useAnimatedReaction(() => shown.value < 0.01, (now, previous) => { if (now !== previous) scheduleOnRN(setGone, now); });
  return { shown, gone };
}

export function HeaderRow({
  slot, sticky = "none", center = false, background = "none", gutter = "sm", width = "xl", gap = "sm", height, minHeight, contained = true,
  collapseAt, smartThreshold = 4, style, children, ref, ...props
}: HeaderRowProps) {
  const theme = useTheme();
  const header = useHeader("HeaderRow");
  const row = useRowHeight(slot, !!header.scroll && sticky === "none", "HeaderRow");
  const { shown, gone } = useSticky(sticky, row.height, header.before(slot), collapseAt ?? row.height, smartThreshold);
  const { fill, ink } = headerFill(theme, background);
  const [ends, setEnds] = useState({ start: 0, end: 0 });
  const value = useMemo(() => ({
    gap: headerGap(theme, gap), center, side: Math.max(ends.start, ends.end),
    report: (side: "start" | "end", w: number) => setEnds((now) => (Math.abs(now[side] - w) < 0.5 ? now : { ...now, [side]: w })),
  }), [theme, gap, center, ends]);
  return (
    <Fold shown={shown} gone={gone} height={row.height} still={!header.scroll || sticky === "always"} fill={fill} line={fill ? header.lineFor(slot) : null}>
      <ContentStyleContext.Provider value={{ color: ink }}>
        <RowContext.Provider value={value}>
          <View
            {...props}
            ref={ref}
            onLayout={row.onLayout}
            style={[
              {
                flexDirection: "row", alignItems: "center", alignSelf: "center", width: "100%", maxWidth: contained ? headerWidth(theme, width) : undefined,
                minHeight: minHeight ?? HEADER_HEIGHTS[height ?? (header.short ? "sm" : "md")], paddingHorizontal: headerGutter(theme, gutter), columnGap: value.gap,
              },
              style,
            ]}
          >
            {children}
          </View>
        </RowContext.Provider>
      </ContentStyleContext.Provider>
    </Fold>
  );
}

/** Slides its content up out of view as `shown` goes to 0, and takes no room for what is hidden. */
function Fold({ shown, gone, height, still, fill, line, children }: { shown: { value: number }; gone: boolean; height: number; still: boolean; fill?: string; line?: ReactNode; children: ReactNode }) {
  const clip = useAnimatedStyle(() => (still || !height ? { height: "auto" as const } : { height: height * shown.value }));
  const fade = useAnimatedStyle(() => ({ opacity: still ? 1 : clamp(shown.value * 1.6 - 0.6, 0, 1) }));
  return (
    <Animated.View style={[styles.clip, { backgroundColor: fill }, clip]}>
      {line}
      {/* Out of view means out of reach: nothing in a hidden row can be focused or read. */}
      <Animated.View style={[still || !height ? null : styles.bottom, fade, gone ? styles.none : null]}>{children}</Animated.View>
    </Animated.View>
  );
}

export type HeaderSlotRowProps = Omit<HeaderRowProps, "slot">;
export const HeaderTop = (props: HeaderSlotRowProps) => <HeaderRow {...props} slot="top" />;
export const HeaderMain = (props: HeaderSlotRowProps) => <HeaderRow {...props} slot="main" />;
export const HeaderBottom = (props: HeaderSlotRowProps) => <HeaderRow {...props} slot="bottom" />;

/* ── Sections ── */

export type HeaderSide = "start" | "center" | "end";
export interface HeaderSectionProps extends Omit<ViewProps, "ref"> {
  side: HeaderSide;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function HeaderSection({ side, style, children, ref, ...props }: HeaderSectionProps) {
  const theme = useTheme();
  const row = useContext(RowContext);
  const center = row?.center ?? false;
  const inner = controlText(children);
  // As high as the row, so that what marks its current item with a line can reach the header's own.
  const line = { flexDirection: "row", alignItems: "center", alignSelf: "stretch", gap: theme.space[1] } as const;
  if (side === "center") return <View {...props} ref={ref} style={[line, { flex: 1, minWidth: 0, justifyContent: center ? "center" : "flex-start" }, style]}>{inner}</View>;
  return (
    // In a centred row both ends take the width of the wider one.
    <View {...props} ref={ref} style={[{ flexShrink: 0, alignSelf: "stretch", minWidth: center ? row?.side : undefined, alignItems: side === "start" ? "flex-start" : "flex-end" }, style]}>
      <View style={[line, styles.tall]} onLayout={(event) => row?.report(side, event.nativeEvent.layout.width)}>{inner}</View>
    </View>
  );
}

export type HeaderSideSectionProps = Omit<HeaderSectionProps, "side">;
export const HeaderStart = (props: HeaderSideSectionProps) => <HeaderSection {...props} side="start" />;
export const HeaderCenter = (props: HeaderSideSectionProps) => <HeaderSection {...props} side="center" />;
export const HeaderEnd = (props: HeaderSideSectionProps) => <HeaderSection {...props} side="end" />;

/* ── Titles ── */

export interface HeaderTitleProps extends BaseTextProps {
  /** Heading level, for browsers. Default 1. */
  level?: HeadingLevel;
}

/** The screen's name in the bar. With a `HeaderLargeTitle` below, it appears when that has scrolled away. */
export function HeaderTitle({ level = 1, style, children, ...props }: HeaderTitleProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const ink = useContext(ContentStyleContext).color;
  const { titleGone, hasTitle } = useHeader("HeaderTitle");
  const [shown, setShown] = useState(!hasTitle);
  useAnimatedReaction(() => !hasTitle || titleGone.value > 0.5, (now, previous) => { if (now !== previous) scheduleOnRN(setShown, now); });
  const seen = useDerivedValue(() => fadeTo(shown ? 1 : 0, "normal", "swift", reduced));
  const rise = useAnimatedStyle(() => ({ opacity: seen.value, transform: [{ translateY: reduced ? 0 : (1 - seen.value) * 6 }] }));
  return (
    <Animated.View style={[styles.shrink, rise]} aria-hidden={!shown || undefined} accessibilityElementsHidden={!shown} importantForAccessibility={shown ? "auto" : "no-hide-descendants"}>
      <BaseText accessibilityRole="header" {...(Platform.OS === "web" ? { "aria-level": level } : null)} numberOfLines={1} {...props} style={[theme.type("base", "semibold"), { color: ink ?? theme.color.text }, style]}>{children}</BaseText>
    </Animated.View>
  );
}

export interface HeaderLargeTitleProps extends HeadingProps {
  gutter?: HeaderGutter;
  width?: HeaderWidth;
}

/** A big title under the bar that scrolls away with the page and hands over to `HeaderTitle`. A pull down makes it grow a little. */
export function HeaderLargeTitle({ gutter = "sm", width = "xl", style, ...props }: HeaderLargeTitleProps) {
  const theme = useTheme();
  const header = useHeader("HeaderLargeTitle");
  const { scroll, titleGone } = header;
  const reduced = useReducedMotion();
  const row = useRowHeight("title", !!scroll, "HeaderLargeTitle");
  const { shown, gone } = useSticky("none", row.height, header.before("title"), 0, 0);
  const y = scroll?.y;
  useAnimatedReaction(() => shown.value, (now) => { titleGone.value = now < 0.35 ? 1 : 0; });
  useEffect(() => () => { titleGone.value = 0; }, [titleGone]);
  const pull = useAnimatedStyle(() => ({ transform: [{ scale: y && !reduced ? 1 + clamp(-y.value / 800, 0, 0.1) : 1 }] }));
  const rtl = useDirection() === "rtl";
  return (
    <Fold shown={shown} gone={gone} height={row.height} still={!scroll}>
      <View onLayout={row.onLayout} style={{ width: "100%", maxWidth: headerWidth(theme, width), alignSelf: "center", paddingHorizontal: headerGutter(theme, gutter), paddingBottom: theme.space[2] }}>
        <Animated.View style={[{ transformOrigin: rtl ? "right" : "left" }, pull]}>
          <Heading level={1} {...props} style={style} />
        </Animated.View>
      </View>
    </Fold>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  bottom: { position: "absolute", bottom: 0, start: 0, end: 0 },
  none: { display: "none" },
  tall: { flexGrow: 1, alignSelf: "auto" },
  shrink: { flexShrink: 1, minWidth: 0 },
});
