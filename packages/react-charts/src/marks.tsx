import { CHART_MARKS, roundedRect, type Corners } from "@virtari-packages/charts-core";

export type BarVariant = "solid" | "gradient" | "soft" | "blocks" | "dots";

interface BarMarkProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  variant: BarVariant;
  /** Bars that run sideways. */
  sideways: boolean;
  /** Set when the value is below zero, so the round end faces away from the baseline. */
  negative?: boolean;
  /** Part of a stack: only the outer end is round, and a gap separates the segments. */
  segment?: "outer" | "inner";
  /** All four corners round, for bars that float. */
  floating?: boolean;
  dimmed?: boolean;
  rtl?: boolean;
  gradientId?: string;
}

/** One bar in any of the five looks. Sizes from Recharts can be negative, so they are normalized first. */
export function BarMark({ color, variant, sideways, negative, segment, floating, dimmed, rtl, gradientId, ...box }: BarMarkProps) {
  let x = box.width < 0 ? box.x + box.width : box.x;
  let y = box.height < 0 ? box.y + box.height : box.y;
  let width = Math.abs(box.width);
  let height = Math.abs(box.height);
  if (segment === "inner") {
    /* The gap sits at the far end, so the stack still stands on the baseline. */
    const gap = Math.min(CHART_MARKS.gap, (sideways ? width : height) / 2);
    if (sideways) {
      if (rtl) x += gap;
      width -= gap;
    } else {
      y += gap;
      height -= gap;
    }
  }
  if (!(width > 0) || !(height > 0)) return null;
  const className = "vds-chart-bar";
  const dim = dimmed || undefined;

  if (variant === "blocks" || variant === "dots") {
    const thick = sideways ? height : width;
    const round = variant === "dots";
    const size = round ? Math.min(thick, 10) : 5;
    const pitch = size + 3;
    const long = sideways ? width : height;
    const count = Math.max(1, Math.round(long / pitch));
    const across = round ? Math.max(1, Math.floor((thick + 3) / pitch)) : 1;
    const inset = round ? (thick - (across * pitch - 3)) / 2 : 0;
    const fromEnd = sideways ? !!rtl !== !!negative : !negative;
    return (
      <g className={className} data-dim={dim} fill={color}>
        {Array.from({ length: count * across }, (_, i) => {
          const step = Math.floor(i / across) * pitch;
          const lane = inset + (i % across) * pitch;
          const along = fromEnd ? long - step - size : step;
          const [cx, cy] = sideways ? [x + along, y + lane] : [x + lane, y + along];
          return round ? (
            <circle key={i} cx={cx + size / 2} cy={cy + size / 2} r={size / 2} />
          ) : (
            <rect key={i} x={cx} y={cy} width={sideways ? size : width} height={sideways ? height : size} rx={2} />
          );
        })}
      </g>
    );
  }

  const r = segment === "inner" ? 0 : CHART_MARKS.barRadius;
  const base = floating ? r : segment ? 0 : 2;
  const farEnd = sideways ? !!negative !== !!rtl : !!negative;
  const corners: Corners = sideways
    ? farEnd ? [r, base, base, r] : [base, r, r, base]
    : farEnd ? [base, base, r, r] : [r, r, base, base];
  return (
    <path
      className={className}
      data-variant={variant}
      data-dim={dim}
      d={roundedRect(x, y, width, height, corners)}
      fill={variant === "gradient" && gradientId ? `url(#${gradientId})` : color}
      stroke={variant === "soft" ? color : undefined}
    />
  );
}

/** Fades a series color toward the baseline. */
export function FadeGradient({ id, color, from, to, sideways, rtl }: { id: string; color: string; from: number; to: number; sideways?: boolean; rtl?: boolean }) {
  const [x1, x2] = sideways ? (rtl ? [0, 1] : [1, 0]) : [0, 0];
  return (
    <linearGradient id={id} x1={x1} x2={x2} y1={0} y2={sideways ? 0 : 1}>
      <stop offset="0%" stopColor={color} stopOpacity={from} />
      <stop offset="100%" stopColor={color} stopOpacity={to} />
    </linearGradient>
  );
}
