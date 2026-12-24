import { CHART_MARKS, createFormatter, describeSeries, seriesLabel, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/charts-core";
import { useId, useMemo } from "react";
import { Area, AreaChart as RechartsAreaChart } from "recharts";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { CURVES, type ChartCurve } from "./LineChart";
import { FadeGradient } from "./marks";
import { ActiveReporter, Axes, GlidingDot, PlotTooltip, goalLine, seriesRows, seriesTable, useCurveMotion, useMeasure, type AxisOptions, type ChartGoal } from "./parts";

export interface AreaChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  series: readonly ChartSeries[];
  curve?: ChartCurve;
  /** "stacked" adds the series up, "share" shows each as part of 100%. */
  layout?: "overlap" | "stacked" | "share";
  legend?: boolean;
  goal?: ChartGoal;
  /** Drag across the plot to read the change between two points. */
  measure?: boolean;
}

export function AreaChart({
  data, x, series, curve = "smooth", layout = "overlap", legend, goal, measure = false,
  hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: AreaChartProps) {
  const id = useId();
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const stacked = layout !== "overlap";
  const sum = (row: ChartRow, keys: readonly ChartSeries[]) => keys.reduce((total, s) => total + (toNumber(row[s.key]) || 0), 0);
  const lead = (row: ChartRow, keys: readonly ChartSeries[]) => (stacked ? sum(row, keys) : toNumber(row[keys[0]?.key ?? ""]));
  const measurement = useMeasure(measure, data, x, (row) => lead(row, series), write, frame.locale);
  const percent = useMemo(() => createFormatter("percent", frame.locale), [frame.locale]);

  return (
    <ChartFrame
      {...frame}
      kind="area"
      series={series}
      legend={legend}
      table={seriesTable(data, x, series, frame.format, frame.locale)}
      summary={describeSeries(data, x, series, write)}
    >
      {(state) => {
        const shown = state.visible.map((s) => s.series);
        return (
          <RechartsAreaChart
            responsive width="100%" height={state.height} data={data as ChartRow[]} stackOffset={layout === "share" ? "expand" : "none"}
            margin={{ top: 12, right: 12, bottom: 0, left: 4 }} {...measurement.handlers}
          >
            <Axes x={x} rtl={state.rtl} format={layout === "share" ? percent : state.format} hideValues={hideValues} hideLabels={hideLabels} grid={grid} formatLabel={formatLabel} domain={domain} />
            <defs>
              {state.visible.map((s) => (
                <FadeGradient key={s.index} id={`${id}${s.index}`} color={s.color} from={stacked ? 0.62 : 0.32} to={stacked ? 0.28 : 0.02} />
              ))}
            </defs>
            {goalLine(goal, state.rtl)}
            {state.visible.map((s) => (
              <SeriesFill
                key={s.series.key} series={s.series} color={s.color} fill={`url(#${id}${s.index})`} curve={curve}
                stackId={stacked ? "all" : undefined} dim={state.dim(s.series.key)}
              />
            ))}
            <PlotTooltip
              cursor="line" data={data} title={(label) => (formatLabel ? formatLabel(label) : label)}
              rows={(row) => {
                const rows = seriesRows(state, stacked ? "stack" : "given")(row);
                if (layout !== "share") return rows;
                const total = sum(row, shown);
                return rows.map((r) => ({ ...r, value: `${r.value} · ${percent(total ? (toNumber(row[r.key]) || 0) / total : 0)}` }));
              }}
            />
            <ActiveReporter data={data} onActive={state.setActive} value={(row) => lead(row, shown)} />
            {measurement.layer}
          </RechartsAreaChart>
        );
      }}
    </ChartFrame>
  );
}

function SeriesFill({ series, color, fill, curve, stackId, dim }: { series: ChartSeries; color: string; fill: string; curve: ChartCurve; stackId?: string; dim: boolean }) {
  const motion = useCurveMotion();
  return (
    <Area
      {...motion}
      className="vds-chart-series"
      dataKey={series.key}
      name={seriesLabel(series)}
      stackId={stackId}
      type={CURVES[curve]}
      stroke={color}
      strokeWidth={CHART_MARKS.line}
      strokeDasharray={series.dashed ? CHART_MARKS.dash : undefined}
      fill={fill}
      fillOpacity={1}
      opacity={dim ? CHART_MARKS.dim : 1}
      activeDot={(dot: { cx?: number; cy?: number }) => <GlidingDot cx={dot.cx} cy={dot.cy} color={color} />}
    />
  );
}
