import { createFormatter, seriesLabel, type ChartFormat, type ChartSlice } from "@virtari-packages/charts-core";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { Pie, PieChart, Sector, type PieSectorShapeProps } from "recharts";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { ChartValue } from "./ChartValue";
import { useCurveMotion } from "./parts";

export interface DonutChartProps extends ChartBaseProps {
  /** Up to six slices. Put the small rest in one slice with the color "neutral". */
  data: readonly ChartSlice[];
  /** Text under the number in the middle at rest. */
  caption?: ReactNode;
  /** Ring thickness as a share of the radius, 0 to 1. */
  thickness?: number;
  /** Half circle, for a wide and low space. */
  half?: boolean;
  legend?: boolean;
  onSelect?: (slice: ChartSlice, index: number) => void;
}

/** Parts of a whole. The middle shows the total, or the slice being pointed at. */
export function DonutChart({ data, caption, thickness = 0.32, half, legend = true, onSelect, ...frame }: DonutChartProps) {
  const total = data.reduce((sum, slice) => sum + Math.max(0, slice.value), 0);
  const percent = useMemo(() => createFormatter("percent", frame.locale), [frame.locale]);
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const share = (slice: ChartSlice) => percent(total ? slice.value / total : 0);
  return (
    <ChartFrame
      {...frame}
      kind="donut"
      series={data.map((slice) => ({ ...slice, value: share(slice) }))}
      legend={legend}
      toggleable={false}
      table={{ head: ["", String(caption ?? "Σ"), "%"], rows: data.map((s) => [seriesLabel(s), write(s.value), share(s)]) }}
      summary={data.map((s) => `${seriesLabel(s)} ${write(s.value)} (${share(s)})`).join(", ")}
    >
      {({ focus, setFocus, setActive, height, rtl, name }) => (
        <DonutPlot
          name={name} data={data} total={total} caption={caption} thickness={thickness} half={half} focus={focus} height={height} rtl={rtl}
          format={frame.format} locale={frame.locale} onSelect={onSelect}
          onFocus={(slice) => {
            setFocus(slice?.key ?? null);
            setActive(slice ? { index: data.indexOf(slice), label: seriesLabel(slice), value: slice.value, row: { ...slice } } : null);
          }}
        />
      )}
    </ChartFrame>
  );
}

interface DonutPlotProps {
  name: FrameState["name"];
  data: readonly ChartSlice[];
  total: number;
  caption?: ReactNode;
  thickness: number;
  half?: boolean;
  focus: string | null;
  height: number;
  rtl: boolean;
  format?: ChartFormat;
  locale?: string;
  onFocus: (slice: ChartSlice | null) => void;
  onSelect?: DonutChartProps["onSelect"];
}

function DonutPlot({ name, data, total, caption, thickness, half, focus, height, rtl, format, locale, onFocus, onSelect }: DonutPlotProps) {
  const motion = useCurveMotion();
  const [cursor, setCursor] = useState(-1);
  const active = data.find((slice) => slice.key === focus);
  const radius = half ? "150%" : "94%";
  const start = half ? 180 : 90;
  const sweep = half ? 180 : 360;
  const move = (index: number) => {
    setCursor(index);
    onFocus(data[index] ?? null);
  };
  return (
    <div
      className="vds-chart-focusable"
      tabIndex={0}
      role="group"
      aria-roledescription="chart"
      {...name}
      onKeyDown={(event) => {
        const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
        const slice = data[cursor];
        if (step) {
          event.preventDefault();
          move((cursor + step + data.length + (cursor < 0 && step < 0 ? 1 : 0)) % data.length);
        } else if (event.key === "Escape") move(-1);
        else if ((event.key === "Enter" || event.key === " ") && slice && onSelect) {
          event.preventDefault();
          onSelect(slice, cursor);
        }
      }}
      onBlur={() => move(-1)}
    >
      <PieChart responsive width="100%" height={height} margin={{ top: 4, right: 4, bottom: 4, left: 4 }} accessibilityLayer={false}>
        <Pie
          {...motion}
          data={data as ChartSlice[]}
          dataKey="value"
          nameKey="key"
          cy={half ? "88%" : "50%"}
          startAngle={start}
          endAngle={rtl ? start + sweep * (half ? -1 : 1) : start - sweep}
          innerRadius={`${parseFloat(radius) * (1 - thickness)}%`}
          outerRadius={radius}
          paddingAngle={data.length > 1 ? 2 : 0}
          minAngle={3}
          cornerRadius={6}
          stroke="none"
          rootTabIndex={-1}
          onMouseEnter={(_, index) => onFocus(data[index] ?? null)}
          onMouseLeave={() => onFocus(null)}
          onClick={(_, index) => { const slice = data[index]; if (slice) onSelect?.(slice, index); }}
          shape={(sector: PieSectorShapeProps) => {
            const slice = data[sector.index];
            const on = slice?.key === focus;
            return (
              <g className="vds-chart-slice" data-active={on || undefined} data-dim={(focus !== null && !on) || undefined} data-pressable={onSelect ? true : undefined} style={{ transformOrigin: `${sector.cx}px ${sector.cy}px` }}>
                <Sector
                  cx={sector.cx} cy={sector.cy} innerRadius={sector.innerRadius} outerRadius={sector.outerRadius}
                  startAngle={sector.startAngle} endAngle={sector.endAngle} cornerRadius={6} fill={chartColor(slice?.color, sector.index)}
                />
              </g>
            );
          }}
        />
      </PieChart>
      <div
        className="vds-chart-center" data-half={half || undefined} dir={rtl ? "rtl" : "ltr"} data-vds-dir="" role="status"
        /* The hole as a share of the radius the pie is drawn from, less the curve at the height of the text. */
        style={{ "--_hole": (parseFloat(radius) / 100) * (1 - thickness) * 0.9 } as CSSProperties}
      >
        <ChartValue tight value={active?.value ?? total} format={format} locale={locale} />
        <span className="vds-chart-caption vds-bidi">{active ? seriesLabel(active) : caption}</span>
      </div>
    </div>
  );
}
