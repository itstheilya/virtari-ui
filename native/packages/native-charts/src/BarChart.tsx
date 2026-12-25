import { CHART_MARKS, createFormatter, describeSeries, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/native-charts-core";
import { useEffect, useMemo, useRef } from "react";
import { CartesianPlot, extentOf, seriesRows, seriesTable, type AxisOptions, type ChartGoal, type Plot } from "./CartesianPlot";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { chartSurface } from "./Charts.tokens";
import type { ActivePoint } from "./context";
import { BarsMark, CurveMark, type BarRect } from "./marks";
import type { BarVariant } from "./shapes";

export interface BarChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  series: readonly ChartSeries[];
  /** Series drawn as lines over the bars. They share the one value axis, so they need the same unit. */
  lines?: readonly ChartSeries[];
  layout?: "grouped" | "stacked";
  /** "horizontal" runs the bars sideways, which suits long names. */
  orientation?: "vertical" | "horizontal";
  variant?: BarVariant;
  /** Full-length track behind each bar. For one series with a natural maximum. */
  track?: boolean;
  legend?: boolean;
  goal?: ChartGoal;
  /** Called with the row when a category is tapped. */
  onSelect?: (row: ChartRow, index: number) => void;
}

const NONE: readonly ChartSeries[] = [];
const GROUP_GAP = 3;

/** Share of the plot for bar `slot` of `slots` in a category: the Recharts band rules, with a cap on thickness. */
export function barSlot(plot: Plot, sideways: boolean, index: number, slot: number, slots: number, gapShare: number, most: number = CHART_MARKS.barMax) {
  const length = sideways ? plot.box.height : plot.box.width;
  const band = plot.band * length;
  const room = Math.max(1, (band * (1 - 2 * gapShare) - (slots - 1) * GROUP_GAP) / slots);
  const size = Math.min(room, most);
  const start = plot.at(index) * length - (slots * size + (slots - 1) * GROUP_GAP) / 2 + slot * (size + GROUP_GAP);
  return { start: start / length, size: size / length };
}

export function BarChart({
  data, x, series, lines = NONE, layout = "grouped", orientation = "vertical", variant = "solid", track, legend, goal, onSelect,
  hideValues, hideLabels, grid, formatLabel, domain, onActiveChange, ...frame
}: BarChartProps) {
  const all = useMemo(() => [...series, ...lines], [series, lines]);
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const sideways = orientation === "horizontal";
  const stacked = layout === "stacked";
  const lineKeys = useMemo(() => new Set(lines.map((s) => s.key)), [lines]);
  const latest = useRef({ onSelect, onActiveChange, data });
  useEffect(() => { latest.current = { onSelect, onActiveChange, data }; });
  const report = useMemo(() => (point: ActivePoint | null) => {
    latest.current.onActiveChange?.(point);
    const row = point && latest.current.data[point.index];
    if (row) latest.current.onSelect?.(row, point.index);
  }, []);

  const lead = (state: FrameState) => (row: ChartRow) => {
    const bars = state.visible.filter((s) => !lineKeys.has(s.series.key));
    const from = bars.length ? bars : state.visible;
    return stacked && bars.length ? bars.reduce((sum, s) => sum + (toNumber(row[s.series.key]) || 0), 0) : toNumber(row[from[0]?.series.key ?? ""]);
  };

  return (
    <ChartFrame
      {...frame} kind="bar" series={all} legend={legend} onActiveChange={report}
      table={seriesTable(data, x, all, frame.format, frame.locale)}
      summary={describeSeries(data, x, all, write)}
    >
      {(state) => {
        const bars = state.visible.filter((s) => !lineKeys.has(s.series.key));
        const curves = state.visible.filter((s) => lineKeys.has(s.series.key)).map((s) => ({ ...s, values: data.map((row) => toNumber(row[s.series.key])) }));
        /* Positive and negative values stack away from zero on their own sides. */
        const above = data.map(() => 0);
        const below = data.map(() => 0);
        const outer = data.map((row) => bars.reduce((last, s, i) => ((toNumber(row[s.series.key]) || 0) > 0 ? i : last), -1));
        const spans = bars.map((s) => data.map((row, i) => {
          const value = toNumber(row[s.series.key]) || 0;
          if (!stacked) return [0, value] as const;
          const side = value < 0 ? below : above;
          const from = side[i]!;
          side[i]! += value;
          return [from, side[i]!] as const;
        }));
        return (
          <CartesianPlot
            state={state} data={data} x={x} layout="band" sideways={sideways} cursor={track ? false : "band"} goal={goal}
            {...{ hideValues, hideLabels, grid, formatLabel, domain }}
            extent={extentOf([0, ...spans.flat(2), ...curves.flatMap((s) => s.values)])}
            dots={curves} tops={data.map((_, i) => Math.max(0, ...spans.map((s) => s[i]![1]), ...curves.map((s) => s.values[i]!)))}
            rows={seriesRows(state)} value={lead(state)}
          >
            {(plot) => {
              const { box, y, at } = plot;
              const slots = stacked ? 1 : Math.max(1, bars.length);
              const rects = bars.map((_, position) => data.map((__, i): BarRect => {
                const { start, size } = barSlot(plot, sideways, i, state.rtl && !sideways && !stacked ? slots - 1 - position : stacked ? 0 : position, slots, 0.24);
                const [from, to] = spans[position]![i]!;
                const [a, b] = [y(from), y(to)];
                const long = { from: Math.min(a, b), length: Math.abs(b - a) };
                return {
                  x: sideways ? long.from : start, y: sideways ? start : long.from,
                  width: sideways ? long.length : size, height: sideways ? size : long.length,
                  base: a, order: i, negative: to < from, segment: stacked ? (outer[i] === position ? 1 : 2) : 0,
                };
              }));
              const look = { variant, sideways, rtl: state.rtl };
              return (
                <>
                  {track && rects[0] && (
                    <BarsMark
                      box={box} count={1} color={state.theme.color.chartTrack} look={{ ...look, variant: "solid", floating: true }}
                      bars={rects[0].map((r) => (sideways ? { ...r, x: 0, width: 1, base: r.base } : { ...r, y: 0, height: 1 }))}
                    />
                  )}
                  {bars.map((s, position) => <BarsMark key={s.series.key} box={box} bars={rects[position]!} count={data.length} color={s.color} look={look} />)}
                  {curves.map((s) => (
                    <CurveMark
                      key={s.series.key} box={box} xs={data.map((_, i) => at(i))} ys={s.values.map(y)} color={s.color} dashed={s.series.dashed}
                      curve="smooth" rtl={state.rtl} surface={chartSurface(state.theme)}
                    />
                  ))}
                </>
              );
            }}
          </CartesianPlot>
        );
      }}
    </ChartFrame>
  );
}
