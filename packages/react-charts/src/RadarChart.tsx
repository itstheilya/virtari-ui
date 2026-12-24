import { CHART_MARKS, createFormatter, describeSeries, seriesLabel, toNumber, type ChartRow, type ChartSeries } from "@virtari-packages/charts-core";
import { useMemo } from "react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart as RechartsRadarChart } from "recharts";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { ActiveReporter, PlotTooltip, seriesRows, seriesTable, useCurveMotion } from "./parts";

export interface RadarChartProps extends ChartBaseProps {
  /** One row for each axis. Five to eight axes read well. */
  data: readonly ChartRow[];
  /** Field with the name of each axis. */
  axis: string;
  /** Up to three series on the same scale. */
  series: readonly ChartSeries[];
  max?: number;
  /** "outline" leaves the shapes open, which helps when they overlap. */
  variant?: "filled" | "outline";
  grid?: "polygon" | "circle";
  legend?: boolean;
}

export function RadarChart({ data, axis, series, max, variant = "filled", grid = "polygon", legend, height = 300, ...frame }: RadarChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  return (
    <ChartFrame
      {...frame}
      height={height}
      kind="radar"
      series={series}
      legend={legend}
      table={seriesTable(data, axis, series, frame.format, frame.locale)}
      summary={describeSeries(data, axis, series, write)}
    >
      {(state) => (
        <RechartsRadarChart responsive width="100%" height={height} data={data as ChartRow[]} outerRadius="80%" margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
          <PolarGrid gridType={grid} stroke="var(--vds-color-chart-grid)" />
          <PolarAngleAxis dataKey={axis} tickLine={false} axisLine={false} tick={{ fill: "var(--vds-color-text-muted)", fontSize: 12 }} />
          <PolarRadiusAxis domain={[0, max ?? "auto"]} tick={false} axisLine={false} tickCount={5} />
          <PlotTooltip cursor={false} data={data} rows={seriesRows(state)} />
          {state.visible.map((s) => (
            <RadarShape key={s.series.key} series={s.series} color={s.color} filled={variant === "filled"} dim={state.dim(s.series.key)} />
          ))}
          <ActiveReporter data={data} onActive={state.setActive} value={(row) => toNumber(row[state.visible[0]?.series.key ?? ""])} />
        </RechartsRadarChart>
      )}
    </ChartFrame>
  );
}

function RadarShape({ series, color, filled, dim }: { series: ChartSeries; color: string; filled: boolean; dim: boolean }) {
  const motion = useCurveMotion();
  return (
    <Radar
      {...motion}
      className="vds-chart-series"
      name={seriesLabel(series)}
      dataKey={series.key}
      stroke={color}
      strokeWidth={CHART_MARKS.line}
      strokeLinejoin="round"
      strokeDasharray={series.dashed ? CHART_MARKS.dash : undefined}
      fill={color}
      fillOpacity={filled ? 0.18 : 0}
      opacity={dim ? CHART_MARKS.dim : 1}
      dot={{ r: 3, fill: color, fillOpacity: 1, stroke: "var(--_chart-surface)", strokeWidth: 1.5 }}
      activeDot={{ r: CHART_MARKS.activeDot, fill: color, stroke: "var(--_chart-surface)", strokeWidth: CHART_MARKS.ring }}
    />
  );
}
