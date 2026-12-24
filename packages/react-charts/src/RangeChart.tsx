import { CHART_MARKS, createFormatter, toNumber, type ChartColor, type ChartRow } from "@virtari-packages/charts-core";
import { useMemo, useState } from "react";
import { Bar, BarChart as RechartsBarChart, type BarShapeProps } from "recharts";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { ActiveReporter, Axes, BAR_MOTION, PlotTooltip, goalLine, type AxisOptions, type ChartGoal } from "./parts";

export interface RangeChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  /** Fields with the ends of each range. */
  low: string;
  high: string;
  /** Field with a typical value inside the range, such as the median. */
  middle?: string;
  labels?: { low?: string; high?: string; middle?: string };
  color?: ChartColor;
  goal?: ChartGoal;
}

/** Floating capsules from low to high, for spreads such as latency, prices or temperature. */
export function RangeChart({
  data, x, low, high, middle, labels, color, goal, hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: RangeChartProps) {
  const paint = chartColor(color);
  const [hovered, setHovered] = useState<number | null>(null);
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const fields = [
    { key: high, label: labels?.high ?? high },
    ...(middle ? [{ key: middle, label: labels?.middle ?? middle }] : []),
    { key: low, label: labels?.low ?? low },
  ];

  return (
    <ChartFrame
      {...frame}
      kind="range"
      table={{
        head: ["", ...fields.map((f) => f.label)],
        rows: data.map((row) => [String(row[x] ?? ""), ...fields.map((f) => write(toNumber(row[f.key])))]),
      }}
      onActiveChange={(point) => {
        setHovered(point?.index ?? null);
        frame.onActiveChange?.(point);
      }}
    >
      {(state) => (
        <RechartsBarChart responsive width="100%" height={state.height} data={data as ChartRow[]} margin={{ top: 12, right: 12, bottom: 0, left: 4 }} barCategoryGap="30%">
          <Axes x={x} rtl={state.rtl} format={state.format} hideValues={hideValues} hideLabels={hideLabels} grid={grid} formatLabel={formatLabel} domain={domain} />
          {goalLine(goal, state.rtl)}
          <PlotTooltip
            cursor={false} data={data} title={(label) => (formatLabel ? formatLabel(label) : label)}
            rows={(row) => fields.map((f) => ({ key: f.key, label: f.label, value: state.format(toNumber(row[f.key])) }))}
          />
          <Bar
            {...BAR_MOTION}
            dataKey={(row: ChartRow) => [toNumber(row[low]), toNumber(row[high])]}
            maxBarSize={18}
            shape={(bar: BarShapeProps) => {
              const row = bar.payload as ChartRow;
              const [bottom, top] = [toNumber(row[low]), toNumber(row[high])];
              const y = Math.min(bar.y, bar.y + bar.height);
              const height = Math.max(Math.abs(bar.height), bar.width);
              const at = middle && top > bottom ? (top - toNumber(row[middle])) / (top - bottom) : null;
              const r = bar.width / 2;
              return (
                <g className="vds-chart-bar" data-dim={(hovered !== null && hovered !== bar.originalDataIndex) || undefined}>
                  <rect x={bar.x} y={y} width={bar.width} height={height} rx={r} fill={paint} fillOpacity={at === null ? 1 : 0.32} />
                  {at !== null && <circle cx={bar.x + r} cy={y + r + (height - 2 * r) * at} r={Math.max(3, r - CHART_MARKS.gap)} fill={paint} />}
                </g>
              );
            }}
          />
          <ActiveReporter data={data} onActive={state.setActive} value={(row) => toNumber(row[middle ?? high])} />
        </RechartsBarChart>
      )}
    </ChartFrame>
  );
}
