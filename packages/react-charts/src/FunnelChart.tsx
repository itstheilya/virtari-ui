import { createFormatter, funnelPath, seriesLabel, type ChartColor, type ChartSlice } from "@virtari-packages/charts-core";
import { useId, useMemo, useState } from "react";
import { chartColor } from "./color";
import { createTightFormatter } from "./ChartValue";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { useSpringValues } from "./spring";
import { useWidth } from "./useWidth";

export interface FunnelChartProps extends ChartBaseProps {
  /** Stages in order, each no larger than the one before. */
  data: readonly ChartSlice[];
  color?: ChartColor;
  onSelect?: (stage: ChartSlice, index: number) => void;
}

/** A flow that narrows from stage to stage, with the share that continues between them. Turns upright on narrow screens. */
export function FunnelChart({ data, color = 1, onSelect, ...frame }: FunnelChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const percent = useMemo(() => createFormatter("percent", frame.locale), [frame.locale]);
  const tight = useMemo(() => createTightFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const kept = data.map((stage, i) => (i && data[i - 1]!.value ? stage.value / data[i - 1]!.value : 1));
  const overall = data.map((stage) => (data[0]?.value ? stage.value / data[0].value : 0));
  return (
    <ChartFrame
      {...frame}
      kind="funnel"
      table={{ head: ["", "Σ", "%", "→ %"], rows: data.map((s, i) => [seriesLabel(s), write(s.value), percent(overall[i]!), i ? percent(kept[i]!) : ""]) }}
      summary={data.map((s, i) => `${seriesLabel(s)} ${write(s.value)} (${percent(overall[i]!)})`).join(", ")}
    >
      {(state) => <FunnelPlot data={data} color={chartColor(color)} kept={kept.map(percent)} overall={overall.map(percent)} state={state} tight={tight} onSelect={onSelect} />}
    </ChartFrame>
  );
}

function FunnelPlot({ data, color, kept, overall, state, tight, onSelect }: {
  data: readonly ChartSlice[]; color: string; kept: readonly string[]; overall: readonly string[]; state: FrameState; tight: (value: number) => string; onSelect?: FunnelChartProps["onSelect"];
}) {
  const id = useId();
  const [ref, width] = useWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const values = useSpringValues(data.map((s) => s.value), 0);
  const upright = width > 0 && width < 480;
  const text = upright ? 0 : 52;
  const length = upright ? state.height : width;
  const thickness = upright ? width * 0.56 : state.height - text;
  const step = data.length ? length / data.length : 0;
  const path = funnelPath(values, length, thickness, upright);
  const point = (index: number | null) => {
    setActive(index);
    const stage = index === null ? undefined : data[index];
    state.setActive(stage && index !== null ? { index, label: seriesLabel(stage), value: stage.value, row: { ...stage } } : null);
  };
  const { rtl } = state;
  return (
    <div ref={ref} className="vds-chart-funnel" data-upright={upright || undefined} dir={rtl ? "rtl" : "ltr"} onPointerLeave={() => point(null)}>
      {width > 0 && (
        <svg width={upright ? thickness : length} height={upright ? length : thickness} aria-hidden="true">
          <defs>
            <linearGradient id={id} x1={0} y1={0} x2={upright ? 0 : 1} y2={upright ? 1 : 0}>
              <stop offset="0%" stopColor={color} />
              <stop offset="100%" stopColor={color} stopOpacity={0.45} />
            </linearGradient>
            <clipPath id={`${id}c`}>
              <rect
                className="vds-chart-funnel-lens"
                width={upright ? thickness : step} height={upright ? step : thickness}
                style={{ transform: upright ? `translateY(${(active ?? 0) * step}px)` : `translateX(${(active ?? 0) * step}px)` }}
              />
            </clipPath>
          </defs>
          <g transform={rtl && !upright ? `matrix(-1 0 0 1 ${length} 0)` : undefined}>
            <path className="vds-chart-funnel-shape" data-dim={active !== null || undefined} d={path} fill={`url(#${id})`} />
            {active !== null && <path d={path} fill={color} clipPath={`url(#${id}c)`} />}
          </g>
        </svg>
      )}
      <ol>
        {data.map((stage, i) => (
          <li key={stage.key} data-dim={(active !== null && active !== i) || undefined} onPointerEnter={() => point(i)}>
            {i > 0 && <span className="vds-chart-funnel-kept">{kept[i]}</span>}
            <Stage onPress={onSelect && (() => onSelect(stage, i))} onFocus={() => point(i)} onBlur={() => point(null)}>
              <span dir="auto" className="vds-chart-funnel-name vds-bidi">{seriesLabel(stage)}</span>
              <span className="vds-chart-funnel-value">{tight(stage.value)}</span>
              <span dir="auto" className="vds-chart-caption vds-bidi">{overall[i]}</span>
            </Stage>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Stage({ onPress, children, ...props }: { onPress?: () => void; onFocus: () => void; onBlur: () => void; children: React.ReactNode }) {
  return onPress
    ? <button type="button" className="vds-chart-funnel-stage" onClick={onPress} {...props}>{children}</button>
    : <div className="vds-chart-funnel-stage">{children}</div>;
}
