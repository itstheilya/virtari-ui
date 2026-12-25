import { cn } from "../../lib/utils/cn";
import { SPRINGS, animateFrames, prefersReducedMotion, stepSpring } from "../../lib/utils/spring";
import { createFormatter, formatChange, type ChartFormat } from "../../lib/charts-core";
import { IconArrowDownRight, IconArrowUpRight, IconMinus } from "../icons";
import { useEffect, useMemo, useRef, type ComponentPropsWithoutRef, type CSSProperties } from "react";

/** The longest number in the default format that a tight spot shows in full. */
const TIGHT_LENGTH = 12;

/**
 * A formatter for a spot with little room, such as the middle of a ring or a
 * funnel stage. A number in the default format that is too long is written
 * compact (123.5B); a format the caller chose is left as it is.
 */
export function createTightFormatter(format?: ChartFormat, locale?: string): (value: number) => string {
  const write = createFormatter(format, locale);
  if (format !== undefined && format !== "number") return write;
  const compact = createFormatter("compact", locale);
  return (value) => {
    const full = write(value);
    return full.length > TIGHT_LENGTH ? compact(value) : full;
  };
}

export interface ChartValueProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  value: number;
  format?: ChartFormat;
  locale?: string;
  /** For a spot with little room: writes a long number in the default format compact. Screen readers still get the full one. */
  tight?: boolean;
}

/** A number that runs to its new value. Screen readers only get the final one. */
export function ChartValue({ value, format, locale, tight, className, style, ...props }: ChartValueProps) {
  const full = useMemo(() => createFormatter(format, locale), [format, locale]);
  const formatter = useMemo(() => (tight ? createTightFormatter(format, locale) : full), [tight, format, locale, full]);
  const text = useRef<HTMLSpanElement>(null);
  const spring = useRef({ x: value, v: 0 });

  useEffect(() => {
    const node = text.current;
    if (!node) return;
    if (prefersReducedMotion(node) || !Number.isFinite(value) || !Number.isFinite(spring.current.x)) {
      spring.current = { x: value, v: 0 };
      node.textContent = formatter(value);
      return;
    }
    /* Middle frames keep the decimals of the target, so digits do not jump in and out. */
    const decimals = (String(value).split(".")[1] ?? "").length;
    const factor = 10 ** Math.min(decimals, 4);
    return animateFrames((dt) => {
      const moving = stepSpring(spring.current, value, SPRINGS.quick, dt);
      node.textContent = formatter(moving ? Math.round(spring.current.x * factor) / factor : value);
      return moving;
    });
  }, [value, formatter]);

  return (
    // The length of the final text lets a chart center size the number to its room.
    <span {...props} className={cn("vds-chart-value", className)} style={{ "--_chars": formatter(value).length, ...style } as CSSProperties}>
      <span ref={text} aria-hidden="true">{formatter(spring.current.x)}</span>
      <span className="vds-chart-sr">{full(value)}</span>
    </span>
  );
}

export interface ChartDeltaProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** Relative change: 0.12 is +12%. Null shows a dash. */
  change: number | null;
  /** Set for measures where less is better, such as cost or latency. */
  lowerIsBetter?: boolean;
  locale?: string;
}

/** A signed change. The arrow follows the direction and the color follows good or bad. */
export function ChartDelta({ change, lowerIsBetter, locale, className, ...props }: ChartDeltaProps) {
  const rounded = Math.round((change ?? 0) * 1000);
  const Icon = rounded > 0 ? IconArrowUpRight : rounded < 0 ? IconArrowDownRight : IconMinus;
  const tone = rounded === 0 ? "neutral" : rounded > 0 !== !!lowerIsBetter ? "positive" : "negative";
  return (
    <span {...props} data-tone={tone} className={cn("vds-chart-delta", className)}>
      <Icon size={16} stroke={2.25} aria-hidden="true" />
      {formatChange(change, locale)}
    </span>
  );
}
