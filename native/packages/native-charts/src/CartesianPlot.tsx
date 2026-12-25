import {
  CHART_MARKS, CHART_MOTION, createFormatter, formatChange, relativeChange, seriesLabel, toNumber, type ChartFormat, type ChartRow, type ChartSeries,
} from "@virtari-packages/native-charts-core";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { fadeTo, springTo, useEvent } from "@virtari-packages/native-utils";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { PixelRatio, StyleSheet, Text, View } from "react-native";
import Animated, { ReduceMotion, useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withTiming, type SharedValue } from "react-native-reanimated";
import { Circle, DashPathEffect, Group, Line, Rect, RoundedRect, vec } from "react-native-skia";
import { scheduleOnRN } from "react-native-worklets";
import { CartesianChart, useChartPressState, type ChartPressState } from "victory-native";
import type { FrameState } from "./ChartFrame";
import { FloatingTip, TipPanel, type TipRow } from "./ChartTooltip";
import { CHART, chartColor, chartSurface, useChartStyles } from "./Charts.tokens";
import { claimReading, dropReading, type ActivePoint } from "./context";
import { FLUID } from "./motion";
import { niceTicks } from "./ticks";

export interface AxisOptions {
  /** Hides the value axis and its grid lines. */
  hideValues?: boolean;
  hideLabels?: boolean;
  grid?: boolean;
  /** Writes the x values, for example a date as "3 Mar". */
  formatLabel?: (value: string) => string;
  /** Fixed ends of the value axis. "auto" fits the data. */
  domain?: readonly [number | "auto", number | "auto"];
}

export interface ChartGoal {
  value: number;
  label?: string;
}

export interface Box { left: number; top: number; width: number; height: number }

/** Positions are shares of the plot from 0 to 1, so a change of size never disturbs a running animation. */
export interface Plot {
  box: Box;
  count: number;
  /** Middle of a category. It runs from the reading edge. */
  at: (index: number) => number;
  /** Position of a value along the value axis: down from the top, or from the left for sideways bars. */
  y: (value: number) => number;
  /** Length of one category. */
  band: number;
  /** The row under the finger, or -1. */
  active: SharedValue<number>;
}

export interface CartesianPlotProps extends AxisOptions {
  state: FrameState;
  data: readonly ChartRow[];
  x: string;
  layout: "point" | "band";
  /** Bars that run sideways: categories down, values across. */
  sideways?: boolean;
  /** Lowest and highest value that is drawn. */
  extent: readonly [number, number];
  writeValue?: (value: number) => string;
  cursor: "line" | "band" | false;
  /** Dots that glide to the active row, as values on the axis. */
  dots?: readonly { color: string; values: readonly number[] }[];
  /** Highest value of each row, so the tooltip stays clear of the marks. */
  tops: readonly number[];
  rows: (row: ChartRow, index: number) => readonly TipRow[];
  title?: (label: string, row: ChartRow, index: number) => string;
  footer?: (row: ChartRow) => string;
  value: (row: ChartRow) => number;
  measure?: { value: (row: ChartRow) => number; write: (value: number) => string; locale?: string };
  goal?: ChartGoal;
  top?: number;
  /** For a plot that scrolls: how many categories it still has to move, and the running number of its first row. */
  slide?: { shift: SharedValue<number>; offset: number };
  children: (plot: Plot) => ReactNode;
  /** Text and other views over the drawing. */
  overlay?: (plot: Plot) => ReactNode;
}

type Press = ChartPressState<{ x: number; y: { v: number } }>;
const START = { x: 0, y: { v: 0 } };

export const textWidth = (text: string, size: number) => text.length * size * 0.56 * PixelRatio.getFontScale();

/** Round ticks, and the ends of the value axis. A fixed end stays exactly where it was put. */
export function valueScale([low, high]: readonly [number, number], domain: AxisOptions["domain"] = [0, "auto"], count = 6) {
  const [from, to] = domain;
  const min = from === "auto" ? low : Math.min(from, low);
  const max = to === "auto" ? high : Math.max(to, high);
  const ticks = niceTicks(min, max, count);
  const start = typeof from === "number" && from !== 0 && min === from ? from : ticks[0]!;
  const end = typeof to === "number" && max === to ? to : ticks[ticks.length - 1]!;
  return { min: start, max: end, ticks: ticks.filter((tick) => tick >= start && tick <= end) };
}

export function CartesianPlot(props: CartesianPlotProps) {
  const { state, data, x, layout, sideways = false, extent, goal, domain, hideValues, hideLabels, formatLabel, grid = true, writeValue = state.format } = props;
  const { theme, rtl, height } = state;
  const styles = useChartStyles();
  const [width, setWidth] = useState(0);
  const [measured, setMeasured] = useState<{ key: string; width: number } | null>(null);

  const scale = useMemo(
    () => valueScale(goal ? [Math.min(extent[0], goal.value), Math.max(extent[1], goal.value)] : extent, domain),
    // The two ends are what counts, not the array.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [extent[0], extent[1], goal?.value, domain?.[0], domain?.[1]],
  );
  const labels = useMemo(() => data.map((row) => (formatLabel ? formatLabel(String(row[x] ?? "")) : String(row[x] ?? ""))), [data, x, formatLabel]);
  const values = scale.ticks.map(writeValue);
  const side = sideways ? (hideLabels ? [] : labels) : hideValues ? [] : values;
  const foot = sideways ? !hideValues : !hideLabels;
  const sideKey = side.join("\n");
  const sideWidth = side.length ? (measured?.key === sideKey ? measured.width : Math.max(...side.map((text) => textWidth(text, theme.fontSize.xs)))) : 0;
  const lead = side.length ? Math.ceil(sideWidth) + 2 + CHART.axisGap : CHART.axisGap;
  const box: Box = {
    left: rtl ? CHART.end : lead,
    top: props.top ?? CHART.top,
    width: Math.max(0, width - lead - CHART.end),
    height: Math.max(0, height - (props.top ?? CHART.top) - (foot ? CHART.axis : CHART.axisGap)),
  };

  return (
    <View style={{ height }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {side.length > 0 && (
        <View
          pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden
          style={{ position: "absolute", opacity: 0, left: 0, top: 0, alignItems: "flex-start" }}
          onLayout={(event) => {
            const next = event.nativeEvent.layout.width;
            setMeasured((now) => (now?.key === sideKey && now.width === next ? now : { key: sideKey, width: next }));
          }}
        >
          {side.map((text, i) => <Text key={i} numberOfLines={1} style={styles.label}>{text}</Text>)}
        </View>
      )}
      {width > 0 && box.width > 0 && data.length > 0 && (
        <PlotBody {...props} box={box} width={width} scale={scale} labels={labels} values={values} foot={foot} side={side} grid={grid && !hideValues} />
      )}
    </View>
  );
}

interface PlotBodyProps extends Omit<CartesianPlotProps, "grid"> {
  box: Box;
  width: number;
  scale: { min: number; max: number; ticks: number[] };
  labels: readonly string[];
  values: readonly string[];
  side: readonly string[];
  foot: boolean;
  grid: boolean;
}

function PlotBody(props: PlotBodyProps) {
  const { state, data, layout, sideways = false, box, width, scale, labels, values, side, foot, grid, cursor, dots = [], tops, goal, measure, children, overlay } = props;
  const { theme, rtl, height, reduced } = state;
  const count = data.length;
  const first = useChartPressState(START).state as Press;
  const second = useChartPressState(START).state as Press;
  /** Set by a screen reader, which has no finger on the plot. */
  const spoken = useSharedValue(-1);
  const active = useDerivedValue(() => {
    const at = first.isActive.value || first.isSelected.value ? first.matchedIndex.value : spoken.value;
    return at < count ? at : -1;
  });

  const at = (i: number) => {
    const share = layout === "band" ? (i + 0.5) / count : count > 1 ? i / (count - 1) : 0.5;
    return rtl && !sideways ? 1 - share : share;
  };
  const span = scale.max - scale.min || 1;
  const y = (value: number) => {
    const share = (value - scale.min) / span;
    return sideways ? (rtl ? 1 - share : share) : 1 - share;
  };
  const band = layout === "band" ? 1 / count : count > 1 ? 1 / (count - 1) : 1;
  const plot: Plot = { box, count, at, y, band, active };

  /* For each row: the category position, the top of its marks, then every dot. */
  const spots = data.map((_, i) => [at(i), y(tops[i] ?? scale.max), ...dots.map((dot) => y(dot.values[i] ?? NaN))]);
  const pressRows = data.map((_, i) => ({ at: rtl && !sideways ? count - 1 - i : i, v: 0.5 }));
  const ends: [number, number] = layout === "band" ? [-0.5, count - 0.5] : count > 1 ? [0, count - 1] : [-1, 1];
  const cursorState = useCursor(active, spots, reduced);
  const paint = { muted: chartColor(theme, "neutral"), surface: chartSurface(theme) };
  const drawing = children(plot);
  const chart = {
    data: pressRows, xKey: "at" as const, yKeys: YKEYS,
    explicitSize: { width, height },
    padding: { left: box.left, top: box.top, right: width - box.left - box.width, bottom: height - box.top - box.height },
    chartPressState: measure ? [first, second] : first,
    chartPressConfig: PRESS,
    gestureHandlerConfig: WEB_TOUCH,
    children: () => null,
    renderOutside: () => (
      <>
        {grid && scale.ticks.map((tick) => {
          const p = y(tick);
          return sideways
            ? <Line key={tick} p1={vec(box.left + p * box.width, box.top)} p2={vec(box.left + p * box.width, box.top + box.height)} color={theme.color.chartGrid} strokeWidth={CHART_MARKS.grid} />
            : <Line key={tick} p1={vec(box.left, box.top + p * box.height)} p2={vec(box.left + box.width, box.top + p * box.height)} color={theme.color.chartGrid} strokeWidth={CHART_MARKS.grid} />;
        })}
        {cursor === "band" && <BandCursor cursor={cursorState} box={box} band={band} sideways={sideways} color={theme.color.surfaceHover} />}
        {goal && <GoalLine box={box} at={y(goal.value)} sideways={sideways} color={theme.color.textMuted} />}
        {drawing}
        {cursor === "line" && <LineCursor cursor={cursorState} box={box} color={paint.muted} />}
        {dots.map((dot, i) => <GlidingDot key={i} cursor={cursorState} box={box} channel={i + 2} color={dot.color} surface={paint.surface} />)}
        {measure && (
          <MeasureBand
            first={first} second={second} box={box} at={data.map((_, i) => at(i))} values={data.map(measure.value)}
            colors={[chartColor(theme, "positive"), chartColor(theme, "negative"), paint.muted]}
          />
        )}
      </>
    ),
  };

  return (
    <>
      {sideways
        ? <CartesianChart {...chart} orientation="horizontal" domain={{ x: UNIT, y: [ends[0], ends[1]] }} />
        : <CartesianChart {...chart} domain={{ x: ends, y: UNIT }} />}
      <AxisLabels box={box} width={width} side={side} foot={foot} sideways={sideways} rtl={rtl} labels={labels} values={values} ticks={scale.ticks.map(y)} at={at} band={band} slide={props.slide} />
      {goal?.label ? <GoalLabel goal={goal} box={box} at={y(goal.value)} sideways={sideways} rtl={rtl} /> : null}
      {overlay ? <View pointerEvents="none" style={StyleSheet.absoluteFill}>{overlay(plot)}</View> : null}
      <Reader {...props} cursor={cursorState} active={active} spoken={spoken} first={first} second={second} at={at} />
    </>
  );
}

const YKEYS = ["v"] as const;
const UNIT: [number, number] = [0, 1];
/* A sideways drag reads the chart and an upward one scrolls the page. A tap keeps the reading on screen. */
const PRESS = { pan: { activeOffsetX: [-6, 6], failOffsetY: [-10, 10] }, tap: true } as const;

/* In a browser the page still scrolls up and down under a finger on the plot. */
const WEB_TOUCH = { touchAction: "pan-y" } as const;

interface Cursor {
  glide: SharedValue<{ from: number[]; to: number[] }>;
  clock: SharedValue<number>;
  shown: SharedValue<number>;
  pop: SharedValue<number>;
}

function useCursor(active: SharedValue<number>, spots: number[][], reduced: boolean): Cursor {
  const glide = useSharedValue<{ from: number[]; to: number[] }>({ from: [], to: [] });
  const clock = useSharedValue(1);
  const shown = useSharedValue(0);
  const pop = useSharedValue(0);
  useAnimatedReaction(() => active.value, (now, before) => {
    const target = spots[now];
    if (!target) {
      if (before !== null && before >= 0) {
        shown.value = fadeTo(0, "normal");
        pop.value = fadeTo(0, "normal");
      }
      return;
    }
    const { from, to } = glide.value;
    const fresh = before === null || before < 0;
    const t = clock.value;
    glide.value = { from: fresh ? target : target.map((value, i) => (to[i] === undefined || Number.isNaN(to[i]) ? value : from[i]! + (to[i]! - from[i]!) * t)), to: target };
    clock.value = 0;
    clock.value = fresh ? 1 : withTiming(1, { duration: CHART_MOTION.glide, easing: FLUID, reduceMotion: ReduceMotion.Never });
    shown.value = fadeTo(1, "fast");
    if (fresh) pop.value = springTo(1, "settle", reduced);
  });
  return { glide, clock, shown, pop };
}

function place(cursor: Cursor, channel: number): number {
  "worklet";
  const { from, to } = cursor.glide.value;
  const a = from[channel];
  const b = to[channel];
  return a === undefined || b === undefined ? NaN : a + (b - a) * cursor.clock.value;
}

function LineCursor({ cursor, box, color }: { cursor: Cursor; box: Box; color: string }) {
  const transform = useDerivedValue(() => [{ translateX: box.left + (place(cursor, 0) || 0) * box.width }]);
  return (
    <Group transform={transform} opacity={cursor.shown}>
      <Line p1={vec(0, box.top)} p2={vec(0, box.top + box.height)} color={color} strokeWidth={1} />
    </Group>
  );
}

function BandCursor({ cursor, box, band, sideways, color }: { cursor: Cursor; box: Box; band: number; sideways: boolean; color: string }) {
  const long = band * (sideways ? box.height : box.width);
  const transform = useDerivedValue(() => {
    const middle = place(cursor, 0) || 0;
    return sideways ? [{ translateY: box.top + middle * box.height - long / 2 }] : [{ translateX: box.left + middle * box.width - long / 2 }];
  });
  return (
    <Group transform={transform} opacity={cursor.shown}>
      {sideways
        ? <RoundedRect x={box.left} y={0} width={box.width} height={long} r={8} color={color} />
        : <RoundedRect x={0} y={box.top} width={long} height={box.height} r={8} color={color} />}
    </Group>
  );
}

function GlidingDot({ cursor, box, channel, color, surface }: { cursor: Cursor; box: Box; channel: number; color: string; surface: string }) {
  const cx = useDerivedValue(() => box.left + (place(cursor, 0) || 0) * box.width);
  const cy = useDerivedValue(() => box.top + (place(cursor, channel) || 0) * box.height);
  const opacity = useDerivedValue(() => (Number.isNaN(place(cursor, channel)) ? 0 : 1));
  const outer = useDerivedValue(() => Math.max(0, cursor.pop.value) * (CHART_MARKS.activeDot + CHART_MARKS.ring / 2));
  const inner = useDerivedValue(() => Math.max(0, cursor.pop.value) * (CHART_MARKS.activeDot - CHART_MARKS.ring / 2 + 0.5));
  return (
    <Group opacity={opacity}>
      <Circle cx={cx} cy={cy} r={outer} color={surface} />
      <Circle cx={cx} cy={cy} r={inner} color={color} />
    </Group>
  );
}

function GoalLine({ box, at, sideways, color }: { box: Box; at: number; sideways: boolean; color: string }) {
  const [p1, p2] = sideways
    ? [vec(box.left + at * box.width, box.top), vec(box.left + at * box.width, box.top + box.height)]
    : [vec(box.left, box.top + at * box.height), vec(box.left + box.width, box.top + at * box.height)];
  return <Line p1={p1} p2={p2} color={color} strokeWidth={1}><DashPathEffect intervals={[5, 5]} /></Line>;
}

function GoalLabel({ goal, box, at, sideways, rtl }: { goal: ChartGoal; box: Box; at: number; sideways: boolean; rtl: boolean }) {
  const styles = useChartStyles();
  const fontSize = useTheme().fontSize.xs;
  const edge = rtl ? { right: 0 } : { left: 0 };
  return (
    <View
      pointerEvents="none"
      style={{ position: "absolute", left: box.left + (sideways ? at * box.width : 0) + 4, width: box.width - 8, top: sideways ? box.top : box.top + at * box.height - fontSize * PixelRatio.getFontScale() * 1.5 }}
    >
      <Text style={[styles.label, { position: "absolute" }, sideways ? null : edge]}>{goal.label}</Text>
    </View>
  );
}

function MeasureBand({ first, second, box, at, values, colors }: { first: Press; second: Press; box: Box; at: number[]; values: number[]; colors: [string, string, string] }) {
  const span = useDerivedValue(() => {
    const on = first.isActive.value && second.isActive.value;
    const a = Math.min(first.matchedIndex.value, second.matchedIndex.value);
    const b = Math.max(first.matchedIndex.value, second.matchedIndex.value);
    if (!on || a < 0 || a === b) return { x: 0, width: 0, tone: 2 };
    const change = values[b]! - values[a]!;
    const left = Math.min(at[a]!, at[b]!) * box.width + box.left;
    return { x: left, width: Math.abs(at[b]! - at[a]!) * box.width, tone: change > 0 ? 0 : change < 0 ? 1 : 2 };
  });
  const x = useDerivedValue(() => span.value.x);
  const end = useDerivedValue(() => span.value.x + span.value.width - 1.5);
  const width = useDerivedValue(() => span.value.width);
  const edge = useDerivedValue(() => (span.value.width ? 1.5 : 0));
  const color = useDerivedValue(() => colors[span.value.tone]!);
  return (
    <>
      <Rect x={x} y={box.top} width={width} height={box.height} color={color} opacity={0.12} />
      <Rect x={x} y={box.top} width={edge} height={box.height} color={color} />
      <Rect x={end} y={box.top} width={edge} height={box.height} color={color} />
    </>
  );
}

interface AxisLabelsProps {
  box: Box; width: number; side: readonly string[]; foot: boolean; sideways: boolean; rtl: boolean;
  labels: readonly string[]; values: readonly string[]; ticks: readonly number[]; at: (i: number) => number; band: number;
  slide?: CartesianPlotProps["slide"];
}

/** Axis text is ordinary Text, so it follows the font scale and shapes every script. */
export function AxisLabels({ box, width, side, foot, sideways, rtl, labels, values, ticks, at, band, slide }: AxisLabelsProps) {
  const styles = useChartStyles();
  const fontSize: number = useTheme().fontSize.xs;
  const line = fontSize * PixelRatio.getFontScale() * 1.4;
  const footTexts = sideways ? values : labels;
  const longest = Math.max(...footTexts.map((text) => textWidth(text, fontSize)));
  const slot = sideways ? box.width / Math.max(1, ticks.length - 1) : box.width * band;
  const every = Math.max(1, Math.ceil((longest + (sideways ? 8 : CHART.labelGap)) / slot));
  const edge = rtl ? { left: box.left + box.width + CHART.axisGap, right: 0, alignItems: "flex-start" as const } : { left: 0, width: box.left - CHART.axisGap, alignItems: "flex-end" as const };
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={StyleSheet.absoluteFill}>
      {side.map((text, i) => {
        const middle = box.top + (sideways ? at(i) : ticks[i]!) * box.height;
        return <View key={`s${i}`} style={[styles2.absolute, edge, { top: middle - line / 2 }]}><Text numberOfLines={1} style={[styles.label, { lineHeight: line }]}>{text}</Text></View>;
      })}
      {foot && <Slider shift={slide?.shift} step={(rtl ? -1 : 1) * band * box.width}>{footTexts.map((text, i) => {
        if ((i + (slide?.offset ?? 0)) % every) return null;
        const wide = Math.max(textWidth(text, fontSize) * 1.3, 24);
        const middle = box.left + (sideways ? ticks[i]! : at(i)) * box.width;
        const left = Math.max(-4, Math.min(width - wide + 4, middle - wide / 2));
        return <Text key={`f${i + (slide?.offset ?? 0)}`} numberOfLines={1} style={[styles.label, styles2.absolute, { left, width: wide, textAlign: "center", top: box.top + box.height + CHART.axisGap, lineHeight: line }]}>{text}</Text>;
      })}</Slider>}
    </View>
  );
}

function Slider({ shift, step, children }: { shift?: SharedValue<number>; step: number; children: ReactNode }) {
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: (shift?.value ?? 0) * step }] }));
  return <Animated.View style={[StyleSheet.absoluteFill, style]}>{children}</Animated.View>;
}
const styles2 = StyleSheet.create({ absolute: { position: "absolute" } });

/** Everything that has to know the active row in React: tooltip, headline and screen reader. */
function Reader({ state, data, x, labels, rows, title, footer, value, box, width, sideways, measure, cursor, active, spoken, first, second, at }: Omit<PlotBodyProps, "cursor"> & {
  cursor: Cursor; active: SharedValue<number>; spoken: SharedValue<number>; first: Press; second: Press; at: (i: number) => number;
}) {
  const theme = state.theme;
  const styles = useChartStyles();
  const [index, setIndex] = useState(-1);
  const [other, setOther] = useState(-1);
  const latest = useRef({ data, x, labels, value, report: state.setActive });
  latest.current = { data, x, labels, value, report: state.setActive };

  const report = useCallback((next: number) => {
    const now = latest.current;
    setIndex(next);
    const row = now.data[next];
    now.report(row ? ({ index: next, label: now.labels[next] ?? "", value: now.value(row), row } satisfies ActivePoint) : null);
  }, []);
  useAnimatedReaction(() => active.value, (now, before) => { if (now !== (before ?? -1)) scheduleOnRN(report, now); });
  useAnimatedReaction(() => (second.isActive.value ? second.matchedIndex.value : -1), (now, before) => { if (now !== (before ?? -1)) scheduleOnRN(setOther, now); });

  const clear = useEvent(() => {
    first.isSelected.value = false;
    spoken.value = -1;
  });
  const reading = index >= 0;
  useEffect(() => {
    if (!reading) return;
    claimReading(clear);
    return () => dropReading(clear);
  }, [reading, clear]);

  const spotX = useDerivedValue(() => (sideways ? box.left + (place(cursor, 1) || 0) * box.width * 0.6 : box.left + (place(cursor, 0) || 0) * box.width));
  const spotY = useDerivedValue(() => box.top + (place(cursor, sideways ? 0 : 1) || 0) * box.height - (sideways ? 12 : 0));

  const row = data[index];
  const panel = row ? { title: title ? title(labels[index] ?? "", row, index) : labels[index], rows: rows(row, index) } : null;
  const words = panel ? [panel.title, ...panel.rows.map((r) => `${r.label} ${r.value}`)].filter(Boolean).join(", ") : undefined;
  const step = (by: number) => { spoken.value = Math.max(0, Math.min(data.length - 1, (index < 0 ? (by > 0 ? -1 : data.length) : index) + by)); };

  const from = data[Math.min(index, other)];
  const to = data[Math.max(index, other)];
  const measuring = measure && index >= 0 && other >= 0 && index !== other && from && to;
  const change = measuring ? measure.value(to) - measure.value(from) : 0;

  return (
    <>
      <View
        accessible accessibilityRole="adjustable" accessibilityLabel={state.description} accessibilityValue={{ text: words }}
        accessibilityActions={ACTIONS}
        onAccessibilityAction={(event) => step(event.nativeEvent.actionName === "increment" ? 1 : -1)}
        pointerEvents="box-none" style={StyleSheet.absoluteFill}
      />
      {measuring ? (
        <View pointerEvents="none" style={{ position: "absolute", top: box.top, left: box.left, width: box.width, height: 0 }}>
          <View style={{ position: "absolute", left: Math.max(0, Math.min(box.width - 190, ((at(index) + at(other)) / 2) * box.width - 95)), width: 190, alignItems: "center" }}>
            <Surface role="overlay" radius={theme.radius.full} style={styles.pill}>
              <Text accessibilityLiveRegion="polite" style={styles.tipValue}>
                {`${formatChange(relativeChange(measure.value(from), measure.value(to)), measure.locale)}  ·  ${change >= 0 ? "+" : "−"}${measure.write(Math.abs(change))}`}
              </Text>
            </Surface>
          </View>
        </View>
      ) : panel ? (
        <FloatingTip spot={{ x: spotX, y: spotY }} width={width} reduced={state.reduced}>
          <TipPanel title={panel.title} rows={panel.rows} footer={row && footer?.(row)} />
        </FloatingTip>
      ) : null}
    </>
  );
}
const ACTIONS = [{ name: "increment" }, { name: "decrement" }];

export const seriesRows = (state: FrameState, order: "given" | "stack" = "given") => (row: ChartRow): TipRow[] => {
  const rows = state.visible.map(({ series, color }) => ({
    key: series.key, label: seriesLabel(series), value: state.format(toNumber(row[series.key])), color, dashed: series.dashed,
  }));
  return order === "stack" ? rows.reverse() : rows;
};

export const seriesTable = (data: readonly ChartRow[], x: string, series: readonly ChartSeries[], format?: ChartFormat, locale?: string) => {
  const write = createFormatter(format, locale);
  return {
    head: ["", ...series.map(seriesLabel)],
    rows: data.map((row) => [String(row[x] ?? ""), ...series.map((s) => write(toNumber(row[s.key])))]),
  };
};

/** Lowest and highest known number, or [0, 0] when there is none. */
export function extentOf(values: Iterable<number>): [number, number] {
  let low = Infinity;
  let high = -Infinity;
  for (const value of values) {
    if (!Number.isFinite(value)) continue;
    if (value < low) low = value;
    if (value > high) high = value;
  }
  return low <= high ? [low, high] : [0, 0];
}
