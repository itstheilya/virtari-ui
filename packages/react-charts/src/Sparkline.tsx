import { CHART_MARKS, createFormatter, describeSeries, type ChartColor } from "@virtari-packages/charts-core";
import { cn } from "@virtari-packages/utils";
import { useId, useMemo, type CSSProperties } from "react";
import { Area, Bar, ComposedChart, YAxis, type BarShapeProps } from "recharts";
import { chartColor } from "./color";
import type { ChartBaseProps } from "./ChartFrame";
import { BarMark, FadeGradient } from "./marks";
import { BAR_MOTION, useCurveMotion } from "./parts";

export interface SparklineProps extends Pick<ChartBaseProps, "format" | "locale" | "className" | "style"> {
  /** What the numbers are, for screen readers. */
  label: string;
  values: readonly number[];
  variant?: "line" | "area" | "bars";
  color?: ChartColor;
  height?: number;
}

/** A trend at the size of a word. No axes and no tooltip: put the current value beside it as text. */
export function Sparkline({ label, values, variant = "area", color, height = 36, format, locale, className, style }: SparklineProps) {
  const id = useId();
  const paint = chartColor(color);
  const motion = useCurveMotion();
  const rows = useMemo(() => values.map((value, i) => ({ at: String(i + 1), value })), [values]);
  const write = useMemo(() => createFormatter(format, locale), [format, locale]);
  const last = rows.length - 1;
  return (
    <span
      role="img"
      aria-label={`${label}. ${describeSeries(rows, "at", [{ key: "value", label }], write)}`}
      className={cn("vds-chart-spark", className)}
      style={{ ...style, blockSize: height } as CSSProperties}
      dir="ltr"
    >
      <ComposedChart responsive width="100%" height={height} data={rows} margin={{ top: 5, right: 6, bottom: 3, left: 2 }} accessibilityLayer={false} barCategoryGap={2}>
        <YAxis hide domain={variant === "bars" ? [0, "auto"] : ["dataMin", "dataMax"]} />
        <defs><FadeGradient id={id} color={paint} from={0.3} to={0} /></defs>
        {variant === "bars" ? (
          <Bar
            {...BAR_MOTION} dataKey="value"
            shape={(bar: BarShapeProps) => (
              <BarMark x={bar.x} y={bar.y} width={bar.width} height={bar.height} color={paint} variant="solid" sideways={false} dimmed={bar.originalDataIndex !== last} />
            )}
          />
        ) : (
          <Area
            {...motion} dataKey="value" type="monotone" stroke={paint} strokeWidth={2} fill={variant === "area" ? `url(#${id})` : "none"} fillOpacity={1} activeDot={false}
            dot={(dot: { cx?: number; cy?: number; index?: number }) =>
              dot.index === last ? <circle key="end" className="vds-chart-end-dot" cx={dot.cx} cy={dot.cy} r={CHART_MARKS.dot - 0.5} fill={paint} /> : <g key={dot.index} />}
          />
        )}
      </ComposedChart>
    </span>
  );
}
