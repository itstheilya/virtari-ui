import { createFormatter, polar, type ChartColor } from "@virtari-packages/charts-core";
import { useMemo, type ReactNode } from "react";
import { Sector } from "recharts";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { ChartValue } from "./ChartValue";
import { useSpringValues } from "./spring";
import { useWidth } from "./useWidth";

export interface GaugeZone {
  /** The zone reaches up to this value. */
  to: number;
  label: string;
  color: ChartColor;
}

export interface GaugeChartProps extends Omit<ChartBaseProps, "onActiveChange"> {
  value: number;
  min?: number;
  max?: number;
  variant?: "arc" | "ticks";
  color?: ChartColor;
  /** Named bands from low to high. The gauge takes the color and name of the band the value is in. */
  zones?: readonly GaugeZone[];
  /** Text under the number. Defaults to the name of the current zone. */
  caption?: ReactNode;
}

const FROM = -120;
const SWEEP = 240;
const TICKS = 48;

export function GaugeChart({ value, min = 0, max = 100, variant = "arc", color = 1, zones, caption, height = 200, ...frame }: GaugeChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const zone = zones?.find((z) => value <= z.to) ?? zones?.[zones.length - 1];
  const share = Math.min(1, Math.max(0, (value - min) / (max - min || 1)));
  const text = caption ?? zone?.label;
  return (
    <ChartFrame
      {...frame}
      height={height}
      kind="gauge"
      table={{ head: ["", write(max)], rows: [[typeof text === "string" ? text : "", write(value)]] }}
      summary={`${write(value)} / ${write(max)}${zone ? `, ${zone.label}` : ""}`}
    >
      {({ rtl }) => (
        <>
          <GaugeDial share={share} variant={variant} color={chartColor(zone?.color ?? color)} height={height} rtl={rtl} marks={zones?.slice(0, -1).map((z) => (z.to - min) / (max - min || 1)) ?? []} />
          <div className="vds-chart-center" data-gauge dir={rtl ? "rtl" : "ltr"} data-vds-dir="">
            <ChartValue tight value={value} format={frame.format} locale={frame.locale} />
            {text !== undefined && <span className="vds-chart-caption vds-bidi">{text}</span>}
          </div>
        </>
      )}
    </ChartFrame>
  );
}

function GaugeDial({ share, variant, color, height, rtl, marks }: { share: number; variant: "arc" | "ticks"; color: string; height: number; rtl: boolean; marks: readonly number[] }) {
  const [ref, width] = useWidth<HTMLDivElement>();
  const [now = 0] = useSpringValues([share], 0);
  /* 240 degrees leave a quarter of the diameter free below the center. */
  const radius = Math.max(0, Math.min(width / 2 - 4, (height - 8) / 1.5));
  const cx = width / 2;
  const cy = radius + 4;
  const thickness = radius * 0.17;
  const lit = Math.min(1, Math.max(0, now));
  const arc = (from: number, to: number) => ({ cx, cy, startAngle: 90 - (FROM + SWEEP * from), endAngle: 90 - (FROM + SWEEP * to) });
  return (
    <div ref={ref} className="vds-chart-fill">
      {width > 0 && (
        <svg width={width} height={height} aria-hidden="true" style={{ transform: rtl ? "scaleX(-1)" : undefined }}>
          {variant === "arc" ? (
            <>
              <Sector {...arc(0, 1)} innerRadius={radius - thickness} outerRadius={radius} cornerRadius={thickness / 2} fill="var(--vds-color-chart-track)" />
              {lit > 0 && (
                <Sector {...arc(0, Math.max(lit, 0.03))} className="vds-chart-tinted" innerRadius={radius - thickness} outerRadius={radius} cornerRadius={thickness / 2} fill={color} />
              )}
              {marks.map((at) => {
                const angle = FROM + SWEEP * at;
                const [x1, y1] = polar(cx, cy, radius - thickness - 4, angle);
                const [x2, y2] = polar(cx, cy, radius - thickness - 10, angle);
                return <line key={at} className="vds-chart-gauge-mark" x1={x1} y1={y1} x2={x2} y2={y2} />;
              })}
            </>
          ) : (
            Array.from({ length: TICKS }, (_, i) => {
              const at = i / (TICKS - 1);
              const [x1, y1] = polar(cx, cy, radius - thickness, FROM + SWEEP * at);
              const [x2, y2] = polar(cx, cy, radius, FROM + SWEEP * at);
              return (
                <line
                  key={i} className="vds-chart-gauge-tick" data-on={(lit > 0 && at <= lit + 1e-6) || undefined} x1={x1} y1={y1} x2={x2} y2={y2}
                  style={lit > 0 && at <= lit + 1e-6 ? { stroke: color } : undefined}
                />
              );
            })
          )}
        </svg>
      )}
    </div>
  );
}
