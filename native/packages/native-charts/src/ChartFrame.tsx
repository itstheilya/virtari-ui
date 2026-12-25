import { CHART_MARKS, createFormatter, seriesLabel, type ChartFormat, type ChartSeries } from "@virtari-packages/native-charts-core";
import { directionProps, useDirection, useReducedMotion, useTheme, type Theme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import type { ViewRef } from "@virtari-packages/native-utils";
import { useCallback, useMemo, useState, type ReactNode, type Ref } from "react";
import { ScrollView, View, useWindowDimensions, type StyleProp, type ViewStyle } from "react-native";
import { CHART, chartColor, seriesColor, useChartStyles } from "./Charts.tokens";
import { useChartCard, type ActivePoint } from "./context";

/** Props that every chart takes. */
export interface ChartBaseProps {
  /** Accessible name. Inside a ChartCard the card title is used when this is left out. */
  label?: string;
  /** Plot height in points. Left out, charts that default to 260 grow with their own width, up to 416, so they are not a thin strip on a tablet. */
  height?: number;
  /** How values are written: a preset, Intl options, or your own function. */
  format?: ChartFormat;
  /** BCP 47 language tag for numbers. Defaults to the device's. */
  locale?: string;
  /** Called with the point under the finger or screen reader cursor, and null when it leaves. */
  onActiveChange?: (point: ActivePoint | null) => void;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

export interface LegendItem extends ChartSeries {
  /** Shown after the name. */
  value?: string;
}

export interface VisibleSeries { series: ChartSeries; index: number; color: string }

export interface FrameState {
  rtl: boolean;
  reduced: boolean;
  theme: Theme;
  format: (value: number) => string;
  height: number;
  /** Series that are switched on, with their position in the full list so colors stay put. */
  visible: VisibleSeries[];
  /** Slice that was touched in the legend or plot. */
  focus: string | null;
  setFocus: (key: string | null) => void;
  setActive: (point: ActivePoint | null) => void;
  /** What a screen reader says about the whole chart. */
  description: string;
}

interface ChartFrameProps extends ChartBaseProps {
  kind: string;
  series?: readonly LegendItem[];
  legend?: boolean;
  /** Off for slices, where hiding one would change what the rest add up to. */
  toggleable?: boolean;
  /** The same data as text: a header row, then one row for each mark. */
  table: { head: readonly string[]; rows: readonly (readonly string[])[] };
  summary?: string;
  children: (state: FrameState) => ReactNode;
}

const NO_SERIES: readonly LegendItem[] = [];

/** Three wide to one high at most, between the standard height and 1.6 times it. */
export const fittingHeight = (width: number) => Math.round(Math.min(CHART_MARKS.height * 1.6, Math.max(CHART_MARKS.height, width / 3)));

/** Shared shell: name, legend, direction, focus state and the table view. */
export function ChartFrame({
  kind, series = NO_SERIES, legend, toggleable = true, table, summary, children,
  label, height: ownHeight, format, locale, onActiveChange, style, ref,
}: ChartFrameProps) {
  const theme = useTheme();
  // Until the chart is measured the window is the guess, which is right for a chart across the screen.
  const window = useWindowDimensions();
  const [width, setWidth] = useState<number | null>(null);
  const height = ownHeight ?? fittingHeight(width ?? window.width);
  const styles = useChartStyles();
  const card = useChartCard();
  const reduced = useReducedMotion();
  const direction = useDirection();
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [focus, setFocus] = useState<string | null>(null);
  const formatter = useMemo(() => createFormatter(format, locale), [format, locale]);
  const cardSetActive = card?.setActive;

  const setActive = useCallback((point: ActivePoint | null) => {
    cardSetActive?.(point);
    onActiveChange?.(point);
  }, [cardSetActive, onActiveChange]);

  const visible = useMemo(
    () => series.map((s, index) => ({ series: s, index, color: seriesColor(theme, s, index) })).filter((s) => !hidden.has(s.series.key)),
    [series, hidden, theme],
  );

  const toggle = (key: string) => setHidden((current) => {
    const next = new Set(current);
    if (!next.delete(key) && next.size < series.length - 1) next.add(key);
    return next;
  });
  const isolate = (key: string) => setHidden((current) => {
    const alone = current.size === series.length - 1 && !current.has(key);
    return new Set(alone ? [] : series.filter((s) => s.key !== key).map((s) => s.key));
  });
  const description = [label ?? card?.title, summary].filter(Boolean).join(". ");

  return (
    <View ref={ref} style={[styles.root, style]} onLayout={ownHeight === undefined ? (event) => setWidth(event.nativeEvent.layout.width) : undefined}>
      {(legend ?? series.length > 1) && series.length > 0 && (
        <ChartLegend
          items={series} hidden={hidden} focus={focus} marker={kind === "line" || kind === "live" ? "line" : "square"}
          onPress={toggleable ? toggle : (key) => setFocus(focus === key ? null : key)}
          onLongPress={toggleable ? isolate : undefined}
        />
      )}
      {card?.view === "table" ? (
        <ChartTable {...table} label={description} />
      ) : (
        <View style={{ direction: "ltr" }} {...directionProps("ltr")}>
          {children({ rtl: direction === "rtl", reduced, theme, format: formatter, height, visible, focus, setFocus, setActive, description })}
        </View>
      )}
    </View>
  );
}

interface ChartLegendProps {
  items: readonly LegendItem[];
  hidden: ReadonlySet<string>;
  focus: string | null;
  marker: "line" | "square";
  onPress: (key: string) => void;
  onLongPress?: (key: string) => void;
}

function ChartLegend({ items, hidden, focus, marker, onPress, onLongPress }: ChartLegendProps) {
  const theme = useTheme();
  const styles = useChartStyles();
  return (
    <View style={styles.legend}>
      {items.map((item, index) => {
        const off = hidden.has(item.key);
        const name = seriesLabel(item);
        return (
          <Pressable
            key={item.key}
            accessibilityRole="button"
            accessibilityLabel={item.value === undefined ? name : `${name}, ${item.value}`}
            accessibilityState={{ selected: onLongPress ? !off : focus === item.key }}
            radius={theme.radius.full}
            style={({ pressed }) => [
              styles.legendItem,
              { opacity: focus !== null && focus !== item.key ? 0.5 : 1 },
              pressed ? { backgroundColor: theme.color.surfaceHover } : null,
            ]}
            onPress={() => onPress(item.key)}
            onLongPress={onLongPress && (() => onLongPress(item.key))}
          >
            <Swatch color={off ? chartColor(theme, "neutral") : seriesColor(theme, item, index)} marker={marker} dashed={item.dashed} />
            <Text style={[styles.legendLabel, off ? styles.legendOff : null]}>{name}</Text>
            {item.value !== undefined && <Text style={styles.legendValue}>{item.value}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

export function Swatch({ color, marker, dashed }: { color: string; marker: "line" | "square"; dashed?: boolean }) {
  const { width, height } = marker === "line" ? CHART.lineSwatch : { width: CHART.swatch, height: CHART.swatch };
  if (dashed) {
    return (
      <View style={{ width, flexDirection: "row", justifyContent: "space-between" }}>
        {[0, 1].map((i) => <View key={i} style={{ width: width * 0.38, height, borderRadius: height / 2, backgroundColor: color }} />)}
      </View>
    );
  }
  return <View style={{ width, height, borderRadius: marker === "line" ? height / 2 : height * 0.3, backgroundColor: color }} />;
}

function ChartTable({ head, rows, label }: ChartFrameProps["table"] & { label: string }) {
  const styles = useChartStyles();
  const theme = useTheme();
  const widths = head.map((title, c) => Math.min(180, Math.max(title.length, ...rows.map((row) => row[c]?.length ?? 0)) * theme.fontSize.sm * 0.6 + theme.space[4] + theme.space[1]));
  const cell = (text: string, c: number, header: boolean) => (
    <Text key={c} align={c === 0 ? "start" : "end"} style={[c === 0 || header ? styles.tableLabel : styles.tableCell, { minWidth: widths[c], flexGrow: 1, flexBasis: widths[c]}]}>{text}</Text>
  );
  return (
    <ScrollView nestedScrollEnabled style={{ maxHeight: CHART.scrollLimit }} accessibilityLabel={label}>
      <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator={false} contentContainerStyle={{ minWidth: "100%" }}>
        <View style={{ flexGrow: 1 }}>
          <View style={[styles.tableRow, styles.tableHead]}>{head.map((text, c) => cell(text, c, true))}</View>
          {rows.map((row, r) => (
            <View key={r} accessible accessibilityLabel={row.map((text, c) => [head[c], text].filter(Boolean).join(" ")).join(", ")} style={styles.tableRow}>
              {row.map((text, c) => cell(text, c, false))}
            </View>
          ))}
        </View>
      </ScrollView>
    </ScrollView>
  );
}
