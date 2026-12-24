import {
  CHART_MARKS, createFormatter, describeSeries, seriesLabel, toNumber, type ChartRow, type ChartSeries,
} from "@virtari-packages/charts-core";
import { useId, useMemo } from "react";
import { Area, ComposedChart, Line } from "recharts";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { FadeGradient } from "./marks";
import { ActiveReporter, Axes, GlidingDot, PlotTooltip, goalLine, seriesRows, seriesTable, useCurveMotion, useMeasure, type AxisOptions, type ChartGoal } from "./parts";

export type ChartCurve = "smooth" | "straight" | "step";
export const CURVES = { smooth: "monotone", straight: "linear", step: "stepAfter" } as const;

export interface ChartForecast {
  /** The x value of the last measured point. Later points are drawn dashed. */
  from: string;
  /** Fields that hold the low and high end of the expected range of the first series. */
  low?: string;
  high?: string;
  label?: string;
}

export interface LineChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  /** Field with the category or date of each row. */
  x: string;
  series: readonly ChartSeries[];
  curve?: ChartCurve;
  /** Marks every point, for short series where each reading matters. */
  dots?: boolean;
  /** Fades the color of each solid series under its line. Best with one. */
  fill?: boolean;
  legend?: boolean;
  goal?: ChartGoal;
  forecast?: ChartForecast;
  /** Drag across the plot to read the change of the first series between two points. */
  measure?: boolean;
}

export function LineChart({
  data, x, series, curve = "smooth", dots, fill, legend, goal, forecast, measure = false,
  hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: LineChartProps) {
  const id = useId();
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const cut = forecast ? data.findIndex((row) => String(row[x]) === forecast.from) : -1;
  const measurement = useMeasure(measure, data, x, (row) => toNumber(row[series[0]?.key ?? ""]), write, frame.locale);
  const { low, high } = forecast ?? {};

  return (
    <ChartFrame
      {...frame}
      kind="line"
      series={series}
      legend={legend}
      table={seriesTable(data, x, series, frame.format, frame.locale)}
      summary={describeSeries(data, x, series, write)}
    >
      {(state) => (
        <ComposedChart responsive width="100%" height={state.height} data={data as ChartRow[]} margin={{ top: 12, right: 12, bottom: 0, left: 4 }} {...measurement.handlers}>
          <Axes x={x} rtl={state.rtl} format={state.format} hideValues={hideValues} hideLabels={hideLabels} grid={grid} formatLabel={formatLabel} domain={domain} />
          <defs>
            {state.visible.map((s) => <FadeGradient key={s.index} id={`${id}${s.index}`} color={s.color} from={0.26} to={0} />)}
          </defs>
          {low && high && state.visible.some((s) => s.index === 0) && (
            <Area
              dataKey={(row: ChartRow) => (data.indexOf(row) >= cut ? [toNumber(row[low] ?? row[series[0]!.key]), toNumber(row[high] ?? row[series[0]!.key])] : undefined)}
              type={CURVES[curve]} stroke="none" fill={state.visible[0]!.color} fillOpacity={0.14} activeDot={false} tooltipType="none" isAnimationActive={false}
            />
          )}
          {goalLine(goal, state.rtl)}
          {fill && state.visible.filter((s) => !s.series.dashed).map((s) => (
            <SeriesArea key={`fill-${s.series.key}`} dataKey={s.series.key} curve={curve} fill={`url(#${id}${s.index})`} />
          ))}
          {state.visible.map((s) => (
            <SeriesLine
              key={s.series.key} series={s.series} color={s.color} curve={curve} dots={dots} dim={state.dim(s.series.key)}
              part={cut >= 0 ? (row) => data.indexOf(row) <= cut : undefined}
            />
          ))}
          {cut >= 0 && state.visible.map((s) => (
            <SeriesLine
              key={`${s.series.key}-forecast`} series={{ ...s.series, dashed: true }} color={s.color} curve={curve} dim={state.dim(s.series.key)}
              part={(row) => data.indexOf(row) >= cut} quiet
            />
          ))}
          <PlotTooltip
            cursor="line" data={data} rows={seriesRows(state)}
            title={(label, row) => (
              <>
                {formatLabel ? formatLabel(label) : label}
                {cut >= 0 && data.indexOf(row) > cut && forecast?.label ? ` · ${forecast.label}` : ""}
              </>
            )}
          />
          <ActiveReporter data={data} onActive={state.setActive} value={(row) => toNumber(row[state.visible[0]?.series.key ?? ""])} />
          {measurement.layer}
        </ComposedChart>
      )}
    </ChartFrame>
  );
}

function SeriesArea({ dataKey, curve, fill }: { dataKey: string; curve: ChartCurve; fill: string }) {
  const motion = useCurveMotion();
  return <Area {...motion} dataKey={dataKey} type={CURVES[curve]} stroke="none" fill={fill} fillOpacity={1} activeDot={false} tooltipType="none" />;
}

interface SeriesLineProps {
  series: ChartSeries;
  color: string;
  curve: ChartCurve;
  dots?: boolean;
  dim?: boolean;
  part?: (row: ChartRow) => boolean;
  /** Continues another line, so it adds no second dot or tooltip row. */
  quiet?: boolean;
}

export function SeriesLine({ series, color, curve, dots, dim, part, quiet }: SeriesLineProps) {
  const motion = useCurveMotion();
  return (
    <Line
      {...motion}
      className="vds-chart-series"
      data-dim={dim || undefined}
      dataKey={part ? (row: ChartRow) => (part(row) ? row[series.key] : undefined) : series.key}
      name={seriesLabel(series)}
      type={CURVES[curve]}
      stroke={color}
      strokeWidth={CHART_MARKS.line}
      strokeLinecap={series.dashed ? "butt" : "round"}
      strokeDasharray={series.dashed ? CHART_MARKS.dash : undefined}
      opacity={dim ? CHART_MARKS.dim : 1}
      dot={dots ? { r: CHART_MARKS.dot, fill: color, stroke: "var(--_chart-surface)", strokeWidth: CHART_MARKS.gap, strokeDasharray: "0" } : false}
      activeDot={quiet ? false : (dot: { cx?: number; cy?: number }) => <GlidingDot cx={dot.cx} cy={dot.cy} color={color} />}
    />
  );
}
