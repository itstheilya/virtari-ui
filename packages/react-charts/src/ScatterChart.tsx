import { createFormatter, seriesLabel, toNumber, type ChartFormat, type ChartRow, type ChartSeries } from "@virtari-packages/charts-core";
import { useMemo, type CSSProperties } from "react";
import { Scatter, ScatterChart as RechartsScatterChart, Tooltip, ZAxis } from "recharts";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { TipPanel } from "./ChartTooltip";
import { Axes, FLUID, type AxisOptions } from "./parts";

export interface ScatterChartProps extends ChartBaseProps, Omit<AxisOptions, "formatLabel" | "hideLabels"> {
  data: readonly ChartRow[];
  /** Numeric fields for the two axes. */
  x: string;
  y: string;
  /** Numeric field for the area of each dot. */
  size?: string;
  /** Field that names each dot in the tooltip. */
  name?: string;
  /** Field that says which group a row belongs to, matched with the `key` of a series. */
  group?: string;
  /** Up to four groups. With more, dots of similar color can no longer be told apart. */
  series: readonly ChartSeries[];
  labels?: { x?: string; y?: string; size?: string };
  formatX?: ChartFormat;
  formatSize?: ChartFormat;
  legend?: boolean;
}

export function ScatterChart({
  data, x, y, size, name, group, series, labels, formatX, formatSize, legend, hideValues, grid, domain, ...frame
}: ScatterChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const writeX = useMemo(() => createFormatter(formatX, frame.locale), [formatX, frame.locale]);
  const writeSize = useMemo(() => createFormatter(formatSize, frame.locale), [formatSize, frame.locale]);
  const fields = [
    { key: y, label: labels?.y ?? y, write },
    { key: x, label: labels?.x ?? x, write: writeX },
    ...(size ? [{ key: size, label: labels?.size ?? size, write: writeSize }] : []),
  ];
  return (
    <ChartFrame
      {...frame}
      kind="scatter"
      series={series}
      legend={legend}
      table={{
        head: ["", ...fields.map((f) => f.label)],
        rows: data.map((row) => [String(row[name ?? group ?? ""] ?? ""), ...fields.map((f) => f.write(toNumber(row[f.key])))]),
      }}
    >
      {(state) => (
        <RechartsScatterChart responsive width="100%" height={state.height} margin={{ top: 12, right: 12, bottom: 0, left: 4 }}>
          <Axes x={x} rtl={state.rtl} format={state.format} numericX={writeX} hideValues={hideValues} grid={grid} domain={domain} />
          <ZAxis type="number" dataKey={size ?? y} range={size ? [60, 900] : [90, 90]} />
          <Tooltip
            cursor={false} offset={14} animationDuration={250} animationEasing={FLUID} wrapperStyle={{ zIndex: 1, pointerEvents: "none" }}
            content={({ active, payload }) => {
              const row = payload?.[0]?.payload as ChartRow | undefined;
              if (!active || !row) return null;
              return (
                <TipPanel
                  title={name ? String(row[name]) : group ? String(row[group]) : undefined}
                  rows={fields.map((f) => ({ key: f.key, label: f.label, value: f.write(toNumber(row[f.key])) }))}
                />
              );
            }}
          />
          {state.visible.map((s) => (
            <Scatter
              key={s.series.key}
              name={seriesLabel(s.series)}
              data={(group ? data.filter((row) => row[group] === s.series.key) : data) as ChartRow[]}
              dataKey={y}
              isAnimationActive={false}
              onMouseEnter={(point) => {
                const row = point.payload as ChartRow;
                state.setActive({ index: data.indexOf(row), label: String(row[name ?? group ?? x] ?? ""), value: toNumber(row[y]), row });
              }}
              onMouseLeave={() => state.setActive(null)}
              shape={(dot: { cx?: number; cy?: number; size?: number; index?: number }) => (
                <circle
                  className="vds-chart-bubble"
                  data-dim={state.dim(s.series.key) || undefined}
                  r={Math.sqrt((dot.size ?? 90) / Math.PI)}
                  fill={s.color}
                  stroke={s.color}
                  style={{ transform: `translate(${dot.cx}px, ${dot.cy}px)`, "--_i": Math.min(dot.index ?? 0, 40) } as CSSProperties}
                />
              )}
            />
          ))}
        </RechartsScatterChart>
      )}
    </ChartFrame>
  );
}
