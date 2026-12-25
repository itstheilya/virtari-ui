import { createFormatter, toWaterfall, type ChartRow, type WaterfallStep } from "@virtari-packages/charts-core";
import { useMemo } from "react";
import { Bar, BarChart as RechartsBarChart, useXAxisScale, useYAxisScale, type BarShapeProps } from "recharts";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { BarMark } from "./marks";
import { ActiveReporter, Axes, BAR_MOTION, PlotTooltip, type AxisOptions } from "./parts";

export interface WaterfallChartProps extends ChartBaseProps, AxisOptions {
  data: readonly ChartRow[];
  x: string;
  /** Field with the change of each step. Rows with `totalKey` set show the level so far instead. */
  y: string;
  totalKey?: string;
  labels?: { change: string; total: string };
}

const LABELS = { change: "Change", total: "Total" };

/** How a level is reached: each step starts where the last one ended. */
export function WaterfallChart({
  data, x, y, totalKey, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain, ...frame
}: WaterfallChartProps) {
  const steps = useMemo(() => toWaterfall(data, x, y, totalKey), [data, x, y, totalKey]);
  const rows = steps as unknown as ChartRow[];
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const signed = (step: WaterfallStep) => (step.total || step.value < 0 ? write(step.value) : `+${write(step.value)}`);

  return (
    <ChartFrame
      {...frame}
      kind="waterfall"
      table={{ head: ["", labels.change, labels.total], rows: steps.map((s) => [s.label, s.total ? "" : signed(s), write(s.end)]) }}
      summary={steps.map((s) => `${s.label} ${signed(s)}`).join(", ")}
    >
      {(state) => (
        <RechartsBarChart responsive width="100%" height={state.height} data={rows} margin={{ top: 20, right: 12, bottom: 0, left: 4 }} barCategoryGap="22%">
          <Axes x="label" rtl={state.rtl} format={state.format} hideValues={hideValues} hideLabels={hideLabels} grid={grid} formatLabel={formatLabel} domain={domain} />
          <PlotTooltip
            cursor="band" data={rows} title={(label) => (formatLabel ? formatLabel(label) : label)}
            rows={(row) => {
              const step = row as unknown as WaterfallStep;
              const total = { key: "total", label: labels.total, value: write(step.end) };
              return step.total ? [total] : [{ key: "change", label: labels.change, value: signed(step), color: chartColor(step.value < 0 ? "negative" : "positive") }, total];
            }}
          />
          <Connectors steps={steps} />
          <Bar
            {...BAR_MOTION}
            /* Recharts fits the axis to [low, high] pairs, so a falling step is given lowest first. */
            dataKey={(row: WaterfallStep) => [Math.min(row.start, row.end), Math.max(row.start, row.end)]}
            maxBarSize={56}
            shape={(bar: BarShapeProps) => {
              const step = bar.payload as WaterfallStep;
              const color = step.total ? chartColor(1) : chartColor(step.value < 0 ? "negative" : "positive");
              const top = Math.min(bar.y, bar.y + bar.height);
              return (
                <g>
                  <BarMark x={bar.x} y={bar.y} width={bar.width} height={bar.height || 2} color={color} variant={step.total ? "solid" : "soft"} sideways={false} floating={!step.total} />
                  {steps.length <= 12 && bar.width > 28 && (
                    <text className="vds-chart-mark-label" x={bar.x + bar.width / 2} y={top - 7} textAnchor="middle">{signed(step)}</text>
                  )}
                </g>
              );
            }}
          />
          <ActiveReporter data={rows} onActive={state.setActive} value={(row) => (row as unknown as WaterfallStep).value} />
        </RechartsBarChart>
      )}
    </ChartFrame>
  );
}

function Connectors({ steps }: { steps: readonly WaterfallStep[] }) {
  const x = useXAxisScale();
  const y = useYAxisScale();
  if (!x || !y) return null;
  return (
    <g className="vds-chart-connectors">
      {steps.slice(0, -1).map((step, i) => {
        const from = x(step.label, { position: "middle" });
        const to = x(steps[i + 1]!.label, { position: "middle" });
        const level = y(step.end);
        return from === undefined || to === undefined || level === undefined ? null : <line key={i} x1={from} x2={to} y1={level} y2={level} />;
      })}
    </g>
  );
}
