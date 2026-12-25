import { Children, createContext, isValidElement, useContext, useEffect, useMemo, useState, type ReactElement, type ReactNode, type Ref } from "react";
import { ScrollView, StyleSheet, View, useWindowDimensions, type GestureResponderEvent, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { Easing, ReduceMotion, cancelAnimation, interpolate, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withTiming } from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";
import IconAlertTriangle from "@tabler/icons-react-native/IconAlertTriangle";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconX from "@tabler/icons-react-native/IconX";
import { ContentStyleContext, ICON_BESIDE, Surface, controlText, readableText, useReducedMotion, useTheme, useCorner, CornerInside } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { Heading, Text, type HeadingProps, type TextProps } from "@virtari-packages/native-text";
import { composeHandlers, type ViewRef } from "@virtari-packages/native-utils";
import {
  CONNECTOR_MIN, EFFECT_BEAT, EFFECT_BEATS, EFFECT_REACH, HORIZONTAL_STEP, LINE, timelineMetrics, timelinePaint, toneForStatus,
  type TimelineDensity, type TimelineItemStatus, type TimelineMetrics, type TimelineSize, type TimelineTone, type TimelineVariant,
} from "./Timeline.tokens";

export type TimelineOrientation = "vertical" | "horizontal";
export type TimelineAlign = "start" | "center" | "alternate";
export type TimelineLine = "solid" | "dashed" | "none";
export type TimelineConnectorMode = "gap" | "touch";
export type TimelineEffect = "none" | "pulse" | "glow" | "ping" | "spotlight";
export type TimelineItemSide = "start" | "end";
export type TimelineStatusLabels = Record<TimelineItemStatus, string>;

const STATUS_LABELS: TimelineStatusLabels = { complete: "Completed", active: "Current", pending: "Not started", error: "Failed", warning: "Needs attention" };

interface RootValue {
  orientation: TimelineOrientation; align: TimelineAlign; variant: TimelineVariant; line: TimelineLine; connector: TimelineConnectorMode;
  metrics: TimelineMetrics; statusLabels: TimelineStatusLabels;
}
const RootContext = createContext<RootValue | null>(null);
const PlaceContext = createContext({ index: 0, last: true });
interface ItemValue { status: TimelineItemStatus; tone: TimelineTone; effect: TimelineEffect; statusLabel?: string }
const ItemContext = createContext<ItemValue>({ status: "pending", tone: "neutral", effect: "none" });

function useRoot(): RootValue {
  const root = useContext(RootContext);
  if (!root) throw new Error("Virtari Timeline parts must be inside <Timeline>.");
  return root;
}
const usePaint = () => {
  const theme = useTheme();
  const { tone, status } = useContext(ItemContext);
  return useMemo(() => timelinePaint(theme, tone, status), [theme, tone, status]);
};

type PartProps = Omit<ViewProps, "ref"> & { ref?: Ref<ViewRef> };

export interface TimelineProps extends PartProps {
  /** `center` and `alternate` need the timeline itself to be 768 points wide. Narrower, they are drawn as `start`. */
  align?: TimelineAlign;
  /** Whether the line keeps a gap to the indicators or touches them. */
  connector?: TimelineConnectorMode;
  density?: TimelineDensity;
  line?: TimelineLine;
  orientation?: TimelineOrientation;
  size?: TimelineSize;
  variant?: TimelineVariant;
  /** Spoken for the `status` of an item. */
  statusLabels?: Partial<TimelineStatusLabels>;
}

/** Events in order, each with a mark on one line. */
export function Timeline({
  align = "start", connector = "gap", density = "comfortable", line = "solid", orientation = "vertical", size = "md", variant = "default",
  statusLabels, style, onLayout, children, ...props
}: TimelineProps) {
  const theme = useTheme();
  // Its own width decides: it may stand in a narrow column of a wide window. The window is the guess until it is measured.
  const window = useWindowDimensions();
  const [own, setOwn] = useState<number | null>(null);
  const wide = (own ?? window.width) >= theme.breakpoint.md;
  const sided = align !== "start" && orientation === "vertical";
  const measure = sided ? composeHandlers(onLayout, (event: LayoutChangeEvent) => setOwn(event.nativeEvent.layout.width)) : onLayout;
  const metrics = useMemo(() => timelineMetrics(theme, size, density, variant), [theme, size, density, variant]);
  const root = useMemo<RootValue>(() => ({
    orientation, align: wide ? align : "start", variant, line, connector, metrics, statusLabels: { ...STATUS_LABELS, ...statusLabels },
  }), [orientation, align, wide, variant, line, connector, metrics, statusLabels]);
  const steps = Children.toArray(children);
  const items = steps.map((child, index) => (
    <PlaceContext.Provider key={(child as { key?: string }).key ?? index} value={{ index, last: index === steps.length - 1 }}>{child}</PlaceContext.Provider>
  ));
  const list = { role: "list" as const, accessibilityLabel: "Timeline", ...props, onLayout: measure };
  return (
    <RootContext.Provider value={root}>
      {orientation === "horizontal" ? (
        <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} style={[styles.scroller, style]} contentContainerStyle={{ flexGrow: 1, paddingVertical: metrics.ring + EFFECT_REACH / 2 }}>
          <View {...list} style={styles.horizontal}>{items}</View>
        </ScrollView>
      ) : <View {...list} style={[{ gap: metrics.gap }, style]}>{items}</View>}
    </RootContext.Provider>
  );
}

export interface TimelineItemProps extends PartProps {
  /** Draws the mark in this state and speaks it. Leave it out for a plain history. */
  status?: TimelineItemStatus;
  /** Color. Follows `status` unless set. */
  tone?: TimelineTone;
  /** Draws attention to the mark for about five seconds, then rests as a ring. */
  effect?: TimelineEffect;
  /** Side of the content in a `center` or `alternate` timeline. */
  side?: TimelineItemSide;
  /** Makes the whole item one button. */
  onPress?: (event: GestureResponderEvent) => void;
}

const kind = (child: ReactNode) => (isValidElement(child) ? child.type : null);
const holdsCard = (content: ReactElement<{ children?: ReactNode }> | undefined) =>
  !!content && Children.toArray(content.props.children).some((child) => kind(child) === TimelineCard);

export function TimelineItem({ status, tone, effect = "none", side, onPress, style, children, ref, ...props }: TimelineItemProps) {
  const theme = useTheme();
  const { orientation, align, variant, connector: mode, metrics, statusLabels } = useRoot();
  const { index, last } = useContext(PlaceContext);
  const value = useMemo<ItemValue>(() => ({
    status: status ?? "pending", tone: tone ?? toneForStatus[status ?? "pending"], effect, statusLabel: status && statusLabels[status],
  }), [status, tone, effect, statusLabels]);

  const parts = Children.toArray(children);
  const indicator = parts.find((part) => kind(part) === TimelineIndicator);
  const connector = last ? null : parts.find((part) => kind(part) === TimelineConnector);
  const opposite = parts.find((part) => kind(part) === TimelineOppositeContent);
  const content = parts.find((part) => kind(part) === TimelineContent) as ReactElement<{ children?: ReactNode }> | undefined;
  const rest = parts.filter((part) => part !== indicator && kind(part) !== TimelineConnector && part !== opposite && part !== content);

  let body: ReactNode;
  if (orientation === "horizontal") {
    const reach = metrics.indicator / 2 + (mode === "gap" ? metrics.lineGap + metrics.ring : 0);
    body = (
      <>
        {opposite}
        <View style={styles.horizontalRail}>
          {connector ? <View style={[styles.horizontalLine, { top: (metrics.indicator - LINE) / 2, paddingHorizontal: reach }]}>{connector}</View> : null}
          {indicator}
        </View>
        {content}
        {rest}
      </>
    );
  } else {
    // The mark lines up with the first line of the title, wherever a card pushes it to.
    const card = variant === "card" || holdsCard(content);
    const lead = (card ? metrics.card + 1 : 0) + (metrics.titleLine - metrics.indicator) / 2;
    const rail = (
      <View style={[styles.rail, { width: metrics.indicator, marginTop: Math.max(0, lead), marginBottom: connector ? -Math.max(0, lead) : 0 }]}>
        {indicator}
        {connector ? (
          <View style={[styles.verticalLine, mode === "gap" ? { marginVertical: metrics.lineGap, marginBottom: metrics.lineGap - metrics.gap } : { marginBottom: -metrics.gap }]}>{connector}</View>
        ) : null}
      </View>
    );
    const text = (
      <View style={[styles.fill, { paddingTop: Math.max(0, -lead), paddingBottom: last ? 0 : metrics.end }]}>
        {align === "start" ? opposite : null}
        {content}
        {rest}
      </View>
    );
    if (align === "start") body = <View style={[styles.row, { gap: metrics.side }]}>{rail}{text}</View>;
    else {
      const before = side ? side === "start" : align === "alternate" && index % 2 === 1;
      const other = <View style={[styles.fill, { paddingTop: Math.max(0, metrics.indicator / 2 - 8 + Math.max(0, lead)), alignItems: before ? "flex-start" : "flex-end" }]}>{opposite}</View>;
      body = <View style={[styles.row, { gap: theme.space[5] }]}>{before ? text : other}{rail}{before ? other : text}</View>;
    }
  }

  const across: StyleProp<ViewStyle> = orientation === "horizontal" ? { flexGrow: 1, flexBasis: HORIZONTAL_STEP, alignItems: "center", gap: theme.space[2] } : null;
  return (
    <ItemContext.Provider value={value}>
      {onPress ? (
        <Pressable
          accessibilityRole="button" scale="card" radius={theme.radius.element} {...props}
          accessibilityLabel={props.accessibilityLabel ?? ([value.statusLabel, readableText(children)].filter(Boolean).join(", ") || undefined)}
          ref={ref} onPress={onPress} style={[across, style]}
        >
          {body}
        </Pressable>
      ) : <View role="listitem" {...props} ref={ref} style={[across, style]}>{body}</View>}
    </ItemContext.Provider>
  );
}

const GLYPHS = { complete: IconCheck, error: IconX, warning: IconAlertTriangle } as const;

/** The mark on the line. Without children it draws a sign for the status. */
export function TimelineIndicator({ style, children, ...props }: PartProps) {
  const theme = useTheme();
  const { metrics } = useRoot();
  const { status, effect, statusLabel } = useContext(ItemContext);
  const paint = usePaint();
  const ink = useMemo(() => ({ color: paint.ink, ownsIcons: true, iconSize: metrics.icon, text: theme.type("xs", "semibold", "tight") }), [paint.ink, metrics.icon, theme]);
  const label = [readableText(children), statusLabel].filter(Boolean).join(", ");
  const glyph = GLYPHS[status as keyof typeof GLYPHS];
  const glow = effect === "glow";
  const shadow = [
    paint.ring || glow ? `0px 0px 0px ${metrics.ring}px ${paint.ring ?? timelinePaint(theme, "neutral", "active").ring}` : null,
    glow ? `0px 0px 24px 0px ${paint.solid}` : null,
  ].filter(Boolean).join(", ");
  return (
    <View style={{ width: metrics.indicator, height: metrics.indicator }}>
      {effect === "pulse" || effect === "ping" || effect === "spotlight" ? <Effect kind={effect} color={paint.solid} /> : null}
      <View
        accessible={label ? true : undefined}
        accessibilityRole={label ? "image" : undefined}
        accessibilityLabel={label || undefined}
        {...props}
        style={[
          styles.indicator,
          { backgroundColor: paint.fill, borderColor: paint.border, borderWidth: metrics.border, borderRadius: theme.radius.full },
          shadow ? { boxShadow: shadow } : null,
          style,
        ]}
      >
        <ContentStyleContext.Provider value={ink}>
          {children != null ? controlText(children, { maxFontSizeMultiplier: 1.3 })
            : glyph ? <Icon icon={glyph} stroke={2.25} />
              : status === "active" ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: paint.solid }} /> : null}
        </ContentStyleContext.Provider>
      </View>
    </View>
  );
}

function Effect({ kind: name, color }: { kind: "pulse" | "ping" | "spotlight"; color: string }) {
  return (
    <>
      <Wave name={name} color={color} />
      {name === "ping" ? <Wave name={name} color={color} delay={EFFECT_BEAT * 0.45} /> : null}
    </>
  );
}

function Wave({ name, color, delay = 0 }: { name: "pulse" | "ping" | "spotlight"; color: string; delay?: number }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const beat = useSharedValue(0);
  const rest = useSharedValue(reduced ? 1 : 0);
  const spot = name === "spotlight";
  useEffect(() => {
    rest.value = reduced ? 1 : 0;
    beat.value = 0;
    if (reduced) return;
    const one = withTiming(1, { duration: spot ? EFFECT_BEAT / 2 : EFFECT_BEAT, easing: spot ? Easing.inOut(Easing.ease) : Easing.out(Easing.ease), reduceMotion: ReduceMotion.Never });
    beat.value = withDelay(delay, withRepeat(one, spot ? EFFECT_BEATS * 2 : EFFECT_BEATS, spot, undefined, ReduceMotion.Never), ReduceMotion.Never);
    if (!delay) rest.value = withDelay(EFFECT_BEAT * EFFECT_BEATS, withTiming(1, { duration: 300, reduceMotion: ReduceMotion.Never }), ReduceMotion.Never);
    return () => { cancelAnimation(beat); cancelAnimation(rest); };
  }, [reduced, spot, delay, beat, rest]);
  const style = useAnimatedStyle(() => {
    const moving = spot
      ? { opacity: interpolate(beat.value, [0, 1], [0.12, 0.24]), scale: interpolate(beat.value, [0, 1], [0.94, 1.12]) }
      : { opacity: interpolate(beat.value, [0, 0.7, 1], [0.55, 0, 0]), scale: interpolate(beat.value, [0, 0.7, 1], [0.72, 1.28, 1.28]) };
    const still = delay ? 0 : spot ? 0.16 : 0.55;
    return {
      opacity: moving.opacity * (1 - rest.value) + still * rest.value,
      transform: [{ scale: moving.scale * (1 - rest.value) + 0.92 * rest.value }],
    };
  });
  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.wave, { borderRadius: theme.radius.full }, spot ? { backgroundColor: color } : { borderWidth: name === "ping" ? 1 : 2, borderColor: color }, style]}
    />
  );
}

/** The line to the next item. The last item draws none. */
export function TimelineConnector({ style, ...props }: PartProps) {
  const { orientation, line } = useRoot();
  const { connector } = usePaint();
  if (line === "none") return null;
  const across = orientation === "horizontal";
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      {...props}
      style={[across ? { width: "100%", height: LINE } : { width: LINE, flexGrow: 1, minHeight: CONNECTOR_MIN, overflow: "hidden" }, line === "solid" ? { backgroundColor: connector, borderRadius: LINE / 2 } : null, style]}
    >
      {line === "dashed" ? (
        <View style={StyleSheet.absoluteFill}>
          <Svg width="100%" height="100%">
            <Line x1={across ? 0 : LINE / 2} y1={across ? LINE / 2 : 0} x2={across ? "100%" : LINE / 2} y2={across ? LINE / 2 : "100%"} stroke={connector} strokeWidth={LINE} strokeDasharray="6 4" />
          </Svg>
        </View>
      ) : null}
    </View>
  );
}

function useBody() {
  const theme = useTheme();
  const { orientation, metrics } = useRoot();
  const across = orientation === "horizontal";
  const text = useMemo(() => ({ text: [theme.type(metrics.body === "1" ? "xs" : "sm"), across ? styles.middle : null] }), [theme, metrics.body, across]);
  return { theme, metrics, text, across };
}

export function TimelineContent({ style, children, ...props }: PartProps) {
  const { theme, metrics, text, across } = useBody();
  const { variant } = useRoot();
  const radius = useCorner(theme.radius.card);
  const layout: StyleProp<ViewStyle> = [{ gap: metrics.inner }, across ? styles.centered : null];
  const inside = <ContentStyleContext.Provider value={text}>{controlText(children)}</ContentStyleContext.Provider>;
  if (variant !== "card") return <View {...props} style={[layout, style]}>{inside}</View>;
  const { role: _, ...rest } = props;
  return <Surface {...rest} radius={radius} style={[layout, { padding: metrics.card, borderWidth: 1, borderColor: theme.color.borderMuted }, style]}><CornerInside outer={radius} gap={metrics.card + 1}>{inside}</CornerInside></Surface>;
}

/** Beside the line in a wide `center` or `alternate` timeline, above the content otherwise. */
export function TimelineOppositeContent({ style, children, ...props }: PartProps) {
  const { theme, across } = useBody();
  const text = useMemo(() => ({ color: theme.color.textMuted, text: [theme.type("xs", "normal", "snug"), across ? styles.middle : null] }), [theme, across]);
  return (
    <View {...props} style={[{ gap: theme.space[1], marginBottom: across ? 0 : theme.space[1] }, across ? styles.centered : null, style]}>
      <ContentStyleContext.Provider value={text}>{controlText(children)}</ContentStyleContext.Provider>
    </View>
  );
}

export function TimelineCard({ role: _, style, children, ...props }: PartProps) {
  const { theme, metrics, text } = useBody();
  const radius = useCorner(theme.radius.card);
  return (
    <Surface {...props} radius={radius} style={[{ width: "100%", gap: theme.space[2], padding: metrics.card, borderWidth: 1, borderColor: theme.color.borderMuted }, style]}>
      <CornerInside outer={radius} gap={metrics.card + 1}>
        <ContentStyleContext.Provider value={text}>{controlText(children)}</ContentStyleContext.Provider>
      </CornerInside>
    </Surface>
  );
}

const headingStep = { "1": "1", "2": "1", "3": "2" } as const;
export type TimelineTitleProps = HeadingProps;
export function TimelineTitle({ level = 3, align, style, ...props }: TimelineTitleProps) {
  const { theme, metrics, across } = useBody();
  return <Heading level={level} size={headingStep[metrics.title as "1"]} align={align ?? (across ? "center" : undefined)} {...props} style={[metrics.title === "1" ? theme.type("xs", "semibold", "snug") : null, style]} />;
}

export type TimelineDescriptionProps = TextProps;
export function TimelineDescription({ align, ...props }: TimelineDescriptionProps) {
  const { metrics, across } = useBody();
  return <Text size={metrics.body} tone="muted" align={align ?? (across ? "center" : undefined)} {...props} />;
}

export type TimelineTimeProps = TextProps;
export function TimelineTime({ align, ...props }: TimelineTimeProps) {
  const { across } = useBody();
  return <Text size="1" tone="muted" align={align ?? (across ? "center" : undefined)} {...props} />;
}

/** A line of small facts that wraps. */
export function TimelineMeta({ style, children, ...props }: PartProps) {
  const { theme, across } = useBody();
  const text = useMemo(() => ({ color: theme.color.textMuted, ownsIcons: true, iconSize: ICON_BESIDE.xs, text: theme.type("xs", "normal", "snug") }), [theme]);
  return (
    <View {...props} style={[styles.wrap, { columnGap: theme.space[2], rowGap: theme.space[1], justifyContent: across ? "center" : undefined }, style]}>
      <ContentStyleContext.Provider value={text}>{controlText(children)}</ContentStyleContext.Provider>
    </View>
  );
}

export function TimelineMedia({ style, children, ...props }: PartProps) {
  const theme = useTheme();
  return <View {...props} style={[styles.wrap, { gap: theme.space[1] }, style]}>{controlText(children)}</View>;
}

export interface TimelineBadgeProps extends PartProps {
  /** Follows the item unless set. */
  tone?: TimelineTone;
}
export function TimelineBadge({ tone, style, children, ...props }: TimelineBadgeProps) {
  const theme = useTheme();
  const item = useContext(ItemContext);
  const paint = timelinePaint(theme, tone ?? item.tone, "active");
  const text = useMemo(() => ({ color: paint.text, iconSize: 12, text: theme.type("xs", "semibold", "snug") }), [paint.text, theme]);
  return (
    <View {...props} style={[styles.badge, { gap: theme.space[1], paddingHorizontal: theme.space[2], paddingVertical: theme.space[0.5], borderRadius: theme.radius.full, backgroundColor: paint.soft, borderColor: paint.line }, style]}>
      <ContentStyleContext.Provider value={text}>{controlText(children)}</ContentStyleContext.Provider>
    </View>
  );
}

export type TimelineIndicatorProps = PartProps;
export type TimelineConnectorProps = PartProps;
export type TimelineContentProps = PartProps;
export type TimelineOppositeContentProps = PartProps;
export type TimelineCardProps = PartProps;
export type TimelineMetaProps = PartProps;
export type TimelineMediaProps = PartProps;

const styles = StyleSheet.create({
  scroller: { flexGrow: 0 },
  horizontal: { flexDirection: "row", flexGrow: 1 },
  horizontalRail: { alignSelf: "stretch", alignItems: "center" },
  // From the middle of this step to the middle of the next.
  horizontalLine: { position: "absolute", start: "50%", width: "100%" },
  rail: { alignItems: "center" },
  verticalLine: { flexGrow: 1 },
  row: { flexDirection: "row" },
  fill: { flex: 1 },
  centered: { alignItems: "center", paddingHorizontal: 8 },
  middle: { textAlign: "center" },
  indicator: { width: "100%", height: "100%", alignItems: "center", justifyContent: "center" },
  wave: { position: "absolute", top: -EFFECT_REACH, bottom: -EFFECT_REACH, start: -EFFECT_REACH, end: -EFFECT_REACH },
  wrap: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  badge: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", minHeight: 24, borderWidth: 1 },
});
