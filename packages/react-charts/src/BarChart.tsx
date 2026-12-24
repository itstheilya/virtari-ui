import { CHART_MARKS, createFormatter, describeSeries, seriesLabel, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/charts-core";
import { useId, useMemo } from "react";
import { Bar, ComposedChart, type BarShapeProps } from "recharts";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { SeriesLine } from "./LineChart";
import { BarMark, FadeGradient, type BarVariant } from "./marks";
import { ActiveReporter, Axes, BAR_MOTION, PlotTooltip, goalLine, seriesRows, seriesTable, type AxisOptions, type ChartGoal } from "./parts";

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
  /** Called with the row when a bar is pressed. */
  onSelect?: (row: ChartRow, index: number) => void;
}

const NONE: readonly ChartSeries[] = [];

export function BarChart({
  data, x, series, lines = NONE, layout = "grouped", orientation = "vertical", variant = "solid", track, legend, goal, onSelect,
  hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: BarChartProps) {
  const id = useId();
  const all = useMemo(() => [...series, ...lines], [series, lines]);
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const sideways = orientation === "horizontal";
  const stacked = layout === "stacked";
  const lineKeys = useMemo(() => new Set(lines.map((s) => s.key)), [lines]);

  const lead = (state: FrameState) => (row: ChartRow) => {
    const bars = state.visible.filter((s) => !lineKeys.has(s.series.key));
    const from = bars.length ? bars : state.visible;
    return stacked && bars.length ? bars.reduce((sum, s) => sum + (toNumber(row[s.series.key]) || 0), 0) : toNumber(row[from[0]?.series.key ?? ""]);
  };

  return (
    <ChartFrame
      {...frame}
      kind="bar"
      series={all}
      legend={legend}
      table={seriesTable(data, x, all, frame.format, frame.locale)}
      summary={describeSeries(data, x, all, write)}
    >
      {(state) => {
        const bars = state.visible.filter((s) => !lineKeys.has(s.series.key));
        /* The outer segment is the last one with a value in that row, so every stack ends round. */
        const outer = (row: ChartRow) => bars.reduce((last, s, i) => ((toNumber(row[s.series.key]) || 0) > 0 ? i : last), -1);
        return (
          <ComposedChart
            responsive width="100%" height={state.height} data={data as ChartRow[]} layout={sideways ? "vertical" : "horizontal"}
            barGap={3} barCategoryGap="24%" margin={{ top: 12, right: 12, bottom: 0, left: 4 }}
          >
            <Axes x={x} rtl={state.rtl} format={state.format} vertical={sideways} hideValues={hideValues} hideLabels={hideLabels} grid={grid} formatLabel={formatLabel} domain={domain} />
            {variant === "gradient" && (
              <defs>
                {bars.map((s) => <FadeGradient key={s.index} id={`${id}${s.index}`} color={s.color} from={1} to={0.35} sideways={sideways} rtl={state.rtl} />)}
              </defs>
            )}
            <PlotTooltip cursor={track ? false : "band"} data={data} rows={seriesRows(state)} title={(label) => (formatLabel ? formatLabel(label) : label)} />
            {bars.map((s, position) => (
              <Bar
                {...BAR_MOTION}
                key={s.series.key}
                className={onSelect ? "vds-chart-pressable" : undefined}
                dataKey={s.series.key}
                name={seriesLabel(s.series)}
                stackId={stacked ? "all" : undefined}
                maxBarSize={CHART_MARKS.barMax}
                background={track ? { fill: "var(--vds-color-chart-track)", radius: CHART_MARKS.barRadius } : false}
                onClick={onSelect ? (_, index) => { const row = data[index]; if (row) onSelect(row, index); } : undefined}
                shape={(bar: BarShapeProps) => (
                  <BarMark
                    x={bar.x} y={bar.y} width={bar.width} height={bar.height}
                    color={s.color} variant={variant} sideways={sideways} rtl={state.rtl} gradientId={`${id}${s.index}`}
                    negative={toNumber(bar.payload?.[s.series.key]) < 0}
                    segment={stacked ? (outer(bar.payload) === position ? "outer" : "inner") : undefined}
                    dimmed={state.dim(s.series.key)}
                  />
                )}
              />
            ))}
            {state.visible.filter((s) => lineKeys.has(s.series.key)).map((s) => (
              <SeriesLine key={s.series.key} series={s.series} color={s.color} curve="smooth" dim={state.dim(s.series.key)} />
            ))}
            {goalLine(goal, state.rtl, sideways)}
            <ActiveReporter data={data} onActive={state.setActive} value={lead(state)} />
          </ComposedChart>
        );
      }}
    </ChartFrame>
  );
}
