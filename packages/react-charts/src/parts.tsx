import {
  CHART_MARKS, CHART_MOTION, createFormatter, formatChange, mix, relativeChange, seriesLabel, springEase, staggered, toNumber,
  type ChartFormat, type ChartRow, type ChartSeries,
} from "@virtari-packages/charts-core";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ReferenceLine, Tooltip, XAxis, YAxis, CartesianGrid, useActiveTooltipDataPoints, useActiveTooltipLabel, useIsTooltipActive, usePlotArea, useXAxisScale,
  type AnimationInterpolateFn, type BarRectangleItem, type CartesianLayout, type MouseHandlerDataParam, type YAxisProps,
} from "recharts";
import type { ActivePoint } from "./context";
import type { FrameState } from "./ChartFrame";
import { TipPanel, type TipRow } from "./ChartTooltip";

export const FLUID = "cubic-bezier(0.22,1,0.36,1)" as const;
const settle = springEase("settle");

/** Draws slowly the first time, then lands every later change on the settle spring. */
export function useCurveMotion() {
  const [entered, setEntered] = useState(false);
  return {
    animationBegin: 0,
    animationDuration: entered ? CHART_MOTION.update : CHART_MOTION.enter,
    animationEasing: entered ? settle : FLUID,
    onAnimationEnd: () => setEntered(true),
  } as const;
}

/** Bars rise one after another on a spring; matched bars travel to their new size together. */
const growBars: AnimationInterpolateFn<BarRectangleItem, CartesianLayout> = (items, clock, layout) => {
  if (!items) return [];
  if (clock === 1) return items.flatMap((item) => (item.status === "removed" ? [] : [item.next]));
  const upright = layout === "horizontal";
  const spring = springEase("slide");
  return items.flatMap((item, i) => {
    if (item.status === "matched") {
      const t = settle(Math.min(1, (clock * CHART_MOTION.enter) / CHART_MOTION.update));
      const { prev, next } = item;
      return [{ ...next, x: mix(prev.x, next.x, t), y: mix(prev.y, next.y, t), width: mix(prev.width, next.width, t), height: mix(prev.height, next.height, t) }];
    }
    if (item.status === "removed") {
      const t = Math.min(1, clock * 3);
      const { prev } = item;
      return [upright ? { ...prev, y: mix(prev.y, prev.y + prev.height, t), height: mix(prev.height, 0, t) } : { ...prev, width: mix(prev.width, 0, t) }];
    }
    const { next } = item;
    const t = spring(staggered(clock, i, items.length));
    return [upright
      ? { ...next, y: mix(next.stackedBarStart, next.y, t), height: mix(0, next.height, t) }
      : { ...next, x: mix(next.stackedBarStart, next.x, t), width: mix(0, next.width, t) }];
  });
};

export const BAR_MOTION = {
  animationBegin: 0,
  animationDuration: CHART_MOTION.enter,
  animationEasing: "linear",
  animationInterpolateFn: growBars,
} as const;

export interface AxisOptions {
  /** Hides the value axis and its grid lines. */
  hideValues?: boolean;
  hideLabels?: boolean;
  grid?: boolean;
  /** Writes the x values, for example a date as "3 Mar". */
  formatLabel?: (value: string) => string;
  /** Fixed ends of the value axis. "auto" fits the data. */
  domain?: readonly [number | "auto", number | "auto"];
}

/** Axes and grid. Values read from the reading edge, so right to left mirrors the whole plot. */
export function Axes({
  x, rtl, format, hideValues, hideLabels, grid = true, formatLabel, domain, vertical, numericX,
}: AxisOptions & { x: string; rtl: boolean; format: (value: number) => string; vertical?: boolean; numericX?: (value: number) => string }) {
  const quiet = { tickLine: false, axisLine: false, tick: { fill: "var(--vds-color-text-muted)", fontSize: 12 } } as const;
  const labelText = (value: unknown) => (formatLabel ? formatLabel(String(value)) : String(value));
  const values = {
    type: "number" as const, tickFormatter: format, domain: domain as YAxisProps["domain"], tickCount: 6, niceTicks: "snap125" as const, hide: hideValues, ...quiet,
  };
  return (
    <>
      {grid && !hideValues && <CartesianGrid horizontal={!vertical || !!numericX} vertical={!!vertical || !!numericX} stroke="var(--vds-color-chart-grid)" />}
      {vertical ? (
        <>
          <XAxis {...values} reversed={rtl} height={28} />
          <YAxis type="category" dataKey={x} hide={hideLabels} orientation={rtl ? "right" : "left"} width="auto" tickFormatter={labelText} tickMargin={8} interval={0} {...quiet} />
        </>
      ) : (
        <>
          {numericX ? (
            <XAxis type="number" dataKey={x} tickFormatter={numericX} reversed={rtl} height={28} tickMargin={8} domain={["auto", "auto"]} tickCount={6} {...quiet} />
          ) : (
            <XAxis dataKey={x} hide={hideLabels} tickFormatter={labelText} reversed={rtl} height={28} tickMargin={8} minTickGap={24} interval="equidistantPreserveStart" {...quiet} />
          )}
          <YAxis {...values} orientation={rtl ? "right" : "left"} width="auto" tickMargin={8} />
        </>
      )}
    </>
  );
}

/** A thin line that glides to the active position. */
export function LineCursor(props: { points?: readonly { x: number; y: number }[] }) {
  const [a, b] = props.points ?? [];
  if (!a || !b) return null;
  return <line className="vds-chart-cursor-line" x1={0} x2={0} y1={a.y} y2={b.y} style={{ transform: `translateX(${a.x}px)` }} />;
}

/** A soft band behind the active category that glides between categories. */
export function BandCursor({ count, points }: { count: number; points?: readonly { x: number; y: number }[] }) {
  const plot = usePlotArea();
  const [a, b] = points ?? [];
  if (!plot || !a || !b || !count) return null;
  const upright = a.x === b.x;
  const width = upright ? plot.width / count : plot.width;
  const height = upright ? plot.height : plot.height / count;
  const x = upright ? a.x - width / 2 : plot.x;
  const y = upright ? plot.y : a.y - height / 2;
  return <rect className="vds-chart-cursor-band" width={width} height={height} rx={8} style={{ transform: `translate(${x}px, ${y}px)` }} />;
}

export function GlidingDot({ cx, cy, color }: { cx?: number; cy?: number; color: string }) {
  if (cx == null || cy == null || Number.isNaN(cy)) return null;
  return <circle className="vds-chart-active-dot" r={CHART_MARKS.activeDot} fill={color} style={{ transform: `translate(${cx}px, ${cy}px)` }} />;
}

interface PlotTooltipProps {
  cursor: "line" | "band" | false;
  /** Rows of the panel for the active data row. */
  rows: (row: ChartRow, index: number) => readonly TipRow[];
  title?: (label: string, row: ChartRow) => ReactNode;
  footer?: (row: ChartRow) => ReactNode;
  data: readonly ChartRow[];
  shared?: boolean;
}

export function PlotTooltip({ cursor, rows, title, footer, data, shared }: PlotTooltipProps) {
  return (
    <Tooltip
      cursor={cursor === "line" ? <LineCursor /> : cursor === "band" ? <BandCursor count={data.length} /> : false}
      shared={shared}
      offset={14}
      animationDuration={CHART_MOTION.glide}
      animationEasing={FLUID}
      wrapperStyle={{ zIndex: 1, pointerEvents: "none" }}
      content={({ active, label, payload, activeIndex }) => {
        const row = payload?.[0]?.payload as ChartRow | undefined;
        if (!active || !row) return null;
        const index = Number(activeIndex);
        const source = data[index] ?? row;
        const name = String(label ?? "");
        return <TipPanel title={title ? title(name, source) : name} rows={rows(source, index)} footer={footer?.(source)} />;
      }}
    />
  );
}

/** Tells the frame which row the pointer or keyboard cursor is on. */
export function ActiveReporter({ onActive, value, data }: {
  onActive: (point: ActivePoint | null) => void;
  value: (row: ChartRow) => number;
  data: readonly ChartRow[];
}) {
  const active = useIsTooltipActive();
  const label = useActiveTooltipLabel();
  const points = useActiveTooltipDataPoints<ChartRow>();
  const row = active ? points?.[0] : undefined;
  const latest = useRef({ onActive, value, data });
  latest.current = { onActive, value, data };
  useEffect(() => {
    const { onActive: report, value: read, data: rows } = latest.current;
    report(row ? { index: rows.indexOf(row), label: String(label ?? ""), value: read(row), row } : null);
  }, [row, label]);
  return null;
}

export const seriesRows = (state: FrameState, order: "given" | "stack" = "given") => (row: ChartRow): TipRow[] => {
  const rows = state.visible.map(({ series, color }) => ({
    key: series.key, label: seriesLabel(series), value: state.format(toNumber(row[series.key])), color, dashed: series.dashed,
  }));
  return order === "stack" ? rows.reverse() : rows;
};

export const seriesTable = (data: readonly ChartRow[], x: string, series: readonly ChartSeries[], format?: ChartFormat, locale?: string) => {
  const write = createFormatter(format, locale);
  return {
    head: ["", ...series.map(seriesLabel)],
    rows: data.map((row) => [String(row[x] ?? ""), ...series.map((s) => write(toNumber(row[s.key])))]),
  };
};

export interface ChartGoal {
  value: number;
  label?: string;
}

export function goalLine(goal: ChartGoal | undefined, rtl: boolean, vertical = false) {
  if (!goal) return null;
  return (
    <ReferenceLine
      {...(vertical ? { x: goal.value } : { y: goal.value })}
      stroke="var(--vds-color-text-muted)"
      strokeDasharray={CHART_MARKS.dash}
      ifOverflow="extendDomain"
      label={goal.label ? { value: goal.label, position: vertical ? "insideTop" : rtl ? "insideBottomRight" : "insideBottomLeft", fill: "var(--vds-color-text-muted)", fontSize: 12 } : undefined}
    />
  );
}

/** Drag across the plot to compare two points. Returns the chart's handlers and the drawing. */
export function useMeasure(enabled: boolean, data: readonly ChartRow[], x: string, value: (row: ChartRow) => number, format: (value: number) => string, locale?: string) {
  const [range, setRange] = useState<{ from: number; to: number } | null>(null);
  const dragging = useRef(false);

  useEffect(() => {
    if (!enabled) return;
    const stop = () => {
      dragging.current = false;
      setRange(null);
    };
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
    return () => {
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
  }, [enabled]);

  const at = (event: MouseHandlerDataParam) => (event.activeTooltipIndex == null ? null : Number(event.activeTooltipIndex));
  const handlers = enabled
    ? {
        onMouseDown: (event: MouseHandlerDataParam) => {
          const index = at(event);
          if (index === null) return;
          dragging.current = true;
          setRange({ from: index, to: index });
        },
        onMouseMove: (event: MouseHandlerDataParam) => {
          const index = at(event);
          if (dragging.current && index !== null) setRange((r) => (r && r.to !== index ? { ...r, to: index } : r));
        },
      }
    : {};

  const measuring = range !== null && range.from !== range.to;
  const [first, last] = range ? [Math.min(range.from, range.to), Math.max(range.from, range.to)] : [0, 0];
  const a = data[first];
  const b = data[last];
  const layer = measuring && a && b ? (
    <MeasureLayer
      from={a[x]}
      to={b[x]}
      change={value(b) - value(a)}
      text={`${formatChange(relativeChange(value(a), value(b)), locale)}  ·  ${value(b) >= value(a) ? "+" : "−"}${format(Math.abs(value(b) - value(a)))}`}
    />
  ) : null;
  return { handlers, layer, measuring };
}

function MeasureLayer({ from, to, change, text }: { from: unknown; to: unknown; change: number; text: string }) {
  const scale = useXAxisScale();
  const plot = usePlotArea();
  const x1 = scale?.(from);
  const x2 = scale?.(to);
  if (x1 === undefined || x2 === undefined || !plot) return null;
  const left = Math.min(x1, x2);
  const width = Math.abs(x2 - x1);
  const pill = Math.min(190, plot.width);
  const x = Math.max(plot.x, Math.min(plot.x + plot.width - pill, left + width / 2 - pill / 2));
  const tone = change > 0 ? "positive" : change < 0 ? "negative" : "neutral";
  return (
    <g className="vds-chart-measure" data-tone={tone} style={{ "--_tone": `var(--vds-color-chart-${tone})` } as CSSProperties}>
      <rect x={left} y={plot.y} width={width} height={plot.height} />
      <line x1={x1} x2={x1} y1={plot.y} y2={plot.y + plot.height} />
      <line x1={x2} x2={x2} y1={plot.y} y2={plot.y + plot.height} />
      <foreignObject x={x} y={plot.y} width={pill} height={28}>
        <div className="vds-chart-measure-pill"><span role="status">{text}</span></div>
      </foreignObject>
    </g>
  );
}
