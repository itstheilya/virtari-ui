import { useState, type KeyboardEvent, type ReactNode } from "react";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { FloatingTip, type TipState } from "./ChartTooltip";

export type StatusLevel = "ok" | "warning" | "down" | "none";

export interface StatusPoint {
  /** When it was, as it should be read: "3 Mar" or "14:00". */
  label: string;
  status: StatusLevel;
  detail?: string;
}

export interface StatusChartProps extends Omit<ChartBaseProps, "format" | "locale"> {
  data: readonly StatusPoint[];
  names?: Record<StatusLevel, string>;
  /** Text at the two ends under the bars. */
  start?: ReactNode;
  end?: ReactNode;
}

const NAMES: Record<StatusLevel, string> = { ok: "Operational", warning: "Degraded", down: "Outage", none: "No data" };

/** History of a service, one bar for each period. Trouble is shorter as well as another color. */
export function StatusChart({ data, names = NAMES, start, end, height = 40, ...frame }: StatusChartProps) {
  const count = (level: StatusLevel) => data.filter((point) => point.status === level).length;
  return (
    <ChartFrame
      {...frame}
      height={height}
      kind="status"
      table={{ head: ["", ""], rows: data.map((p) => [p.label, [names[p.status], p.detail].filter(Boolean).join(". ")]) }}
      summary={(["ok", "warning", "down", "none"] as const).filter(count).map((level) => `${names[level]}: ${count(level)}`).join(", ")}
    >
      {(state) => <StatusPlot data={data} names={names} start={start} end={end} state={state} />}
    </ChartFrame>
  );
}

function StatusPlot({ data, names, start, end, state }: { data: readonly StatusPoint[]; names: Record<StatusLevel, string>; start?: ReactNode; end?: ReactNode; state: FrameState }) {
  const [active, setActive] = useState<number | null>(null);
  const [tip, setTip] = useState<TipState | null>(null);
  const show = (index: number, list: HTMLElement) => {
    const point = data[index];
    const bar = list.children[index] as HTMLElement | undefined;
    if (!point || !bar) return;
    setActive(index);
    setTip({
      x: bar.offsetLeft + bar.offsetWidth / 2, y: 0, title: point.label,
      rows: [{ key: "s", label: point.detail ?? "", value: names[point.status], color: `var(--_status-${point.status})` }],
    });
    state.setActive({ index, label: point.label, value: point.status === "ok" ? 1 : 0, row: { ...point } });
  };
  const leave = () => {
    setActive(null);
    setTip(null);
    state.setActive(null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    if (event.key === "Escape") leave();
    if (!step) return;
    event.preventDefault();
    const from = active ?? (step > 0 !== state.rtl ? -1 : data.length);
    show(Math.min(data.length - 1, Math.max(0, from + (state.rtl ? -step : step))), event.currentTarget);
  };
  return (
    <div className="vds-chart-fill" dir={state.rtl ? "rtl" : "ltr"} data-vds-dir="">
      <div
        className="vds-chart-status" style={{ blockSize: state.height }} tabIndex={0} role="group" aria-roledescription="chart" {...state.name}
        onKeyDown={onKeyDown} onBlur={leave} onPointerLeave={leave}
        onPointerMove={(event) => {
          const list = event.currentTarget;
          const index = Array.prototype.indexOf.call(list.children, (event.target as HTMLElement).closest(".vds-chart-status > *"));
          if (index >= 0 && index !== active) show(index, list);
        }}
      >
        {data.map((point, i) => (
          <span key={i} aria-hidden="true" data-status={point.status} data-active={active === i || undefined} style={{ "--_i": Math.min(i, 90) } as React.CSSProperties}><i /></span>
        ))}
      </div>
      {(start || end) && <div className="vds-chart-status-ends"><span>{start}</span><span>{end}</span></div>}
      <FloatingTip tip={tip} />
    </div>
  );
}
