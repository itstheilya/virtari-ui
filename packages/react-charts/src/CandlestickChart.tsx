import { createFormatter, formatChange, relativeChange, toNumber, type ChartRow } from "@virtari-packages/charts-core";
import { useMemo } from "react";
import { Bar, BarChart as RechartsBarChart, type BarShapeProps } from "recharts";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { ActiveReporter, Axes, BAR_MOTION, PlotTooltip, type AxisOptions } from "./parts";

export interface CandlestickChartProps extends ChartBaseProps, AxisOptions {
  /** Each row holds `open`, `high`, `low` and `close`. */
  data: readonly ChartRow[];
  x: string;
  labels?: { open: string; high: string; low: string; close: string };
}

const LABELS = { open: "Open", high: "High", low: "Low", close: "Close" };
const FIELDS = ["open", "high", "low", "close"] as const;

/** Rising candles are hollow and falling ones are filled, so direction never rests on color alone. */
export function CandlestickChart({
  data, x, labels = LABELS, hideValues, hideLabels, grid, formatLabel, domain = ["auto", "auto"], ...frame
}: CandlestickChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  return (
    <ChartFrame
      {...frame}
      kind="candlestick"
      table={{ head: ["", ...FIELDS.map((f) => labels[f])], rows: data.map((row) => [String(row[x] ?? ""), ...FIELDS.map((f) => write(toNumber(row[f])))]) }}
    >
      {(state) => (
        <RechartsBarChart responsive width="100%" height={state.height} data={data as ChartRow[]} margin={{ top: 12, right: 12, bottom: 0, left: 4 }} barCategoryGap="26%">
          <Axes x={x} rtl={state.rtl} format={state.format} hideValues={hideValues} hideLabels={hideLabels} grid={grid} formatLabel={formatLabel} domain={domain} />
          <PlotTooltip
            cursor="band" data={data} title={(label) => (formatLabel ? formatLabel(label) : label)}
            rows={(row) => FIELDS.map((f) => ({ key: f, label: labels[f], value: state.format(toNumber(row[f])) }))}
            footer={(row) => formatChange(relativeChange(toNumber(row.open), toNumber(row.close)), frame.locale)}
          />
          <Bar
            {...BAR_MOTION}
            dataKey={(row: ChartRow) => [toNumber(row.low), toNumber(row.high)]}
            maxBarSize={18}
            shape={(bar: BarShapeProps) => {
              const row = bar.payload as ChartRow;
              const [open, high, low, close] = FIELDS.map((f) => toNumber(row[f])) as [number, number, number, number];
              const top = Math.min(bar.y, bar.y + bar.height);
              const height = Math.abs(bar.height);
              const at = (value: number) => (high > low ? top + ((high - value) / (high - low)) * height : top);
              const up = close >= open;
              const color = chartColor(up ? "positive" : "negative");
              const bodyTop = at(Math.max(open, close));
              const body = Math.max(2, at(Math.min(open, close)) - bodyTop);
              const middle = bar.x + bar.width / 2;
              return (
                <g className="vds-chart-bar" stroke={color} strokeWidth={1.5}>
                  <line x1={middle} x2={middle} y1={top} y2={bodyTop} />
                  <line x1={middle} x2={middle} y1={bodyTop + body} y2={top + height} />
                  <rect x={bar.x + 0.75} y={bodyTop} width={Math.max(1, bar.width - 1.5)} height={body} rx={2} fill={up ? "none" : color} />
                </g>
              );
            }}
          />
          <ActiveReporter data={data} onActive={state.setActive} value={(row) => toNumber(row.close)} />
        </RechartsBarChart>
      )}
    </ChartFrame>
  );
}
