import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useState } from "react";

export interface TipRow {
  key: string;
  label: string;
  value: string;
  color?: string;
  dashed?: boolean;
}

/** The floating panel. Values lead, because they are what people came for. */
export function TipPanel({ title, rows, footer }: { title?: ReactNode; rows: readonly TipRow[]; footer?: ReactNode }) {
  return (
    <div className="vds-chart-tip">
      {title !== undefined && title !== "" && <div className="vds-chart-tip-title" dir="auto">{title}</div>}
      <ul>
        {rows.map((row) => (
          <li key={row.key}>
            {row.color && (
              <span className="vds-chart-swatch" data-marker="line" data-dashed={row.dashed || undefined} style={{ "--_series": row.color } as CSSProperties} />
            )}
            <span className="vds-chart-tip-label" dir="auto">{row.label}</span>
            <span className="vds-chart-tip-value">{row.value}</span>
          </li>
        ))}
      </ul>
      {footer && <div className="vds-chart-tip-footer">{footer}</div>}
    </div>
  );
}

export interface TipState {
  /** Point the panel belongs to, in pixels inside the plot. */
  x: number;
  y: number;
  title?: ReactNode;
  rows: readonly TipRow[];
}

/** Tooltip for charts that Recharts does not draw. It glides between marks and stays inside the plot. */
export function FloatingTip({ tip }: { tip: TipState | null }) {
  const box = useRef<HTMLDivElement>(null);
  const [place, setPlace] = useState<{ x: number; y: number } | null>(null);

  useLayoutEffect(() => {
    const node = box.current;
    const plot = node?.offsetParent as HTMLElement | null;
    if (!tip || !node || !plot) {
      setPlace(null);
      return;
    }
    const { offsetWidth: w, offsetHeight: h } = node;
    setPlace({
      x: Math.max(0, Math.min(plot.clientWidth - w, tip.x - w / 2)),
      /* Always above the mark, even past the top of the plot, so it never covers what it describes. */
      y: tip.y - h - 12,
    });
  }, [tip]);

  if (!tip) return null;
  return (
    <div
      ref={box}
      className="vds-chart-float"
      role="status"
      data-placed={place ? true : undefined}
      style={place ? { transform: `translate(${place.x}px, ${place.y}px)` } : undefined}
    >
      <TipPanel title={tip.title} rows={tip.rows} />
    </div>
  );
}
