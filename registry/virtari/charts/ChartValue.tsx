import { cn } from "../../lib/utils/cn";
import { SPRINGS, animateFrames, prefersReducedMotion, stepSpring } from "../../lib/utils/spring";
import { createFormatter, formatChange, type ChartFormat } from "../../lib/charts-core";
import { IconArrowDownRight, IconArrowUpRight, IconMinus } from "../icons";
import { useEffect, useMemo, useRef, type ComponentPropsWithoutRef } from "react";

export interface ChartValueProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  value: number;
  format?: ChartFormat;
  locale?: string;
}

/** A number that runs to its new value. Screen readers only get the final one. */
export function ChartValue({ value, format, locale, className, ...props }: ChartValueProps) {
  const formatter = useMemo(() => createFormatter(format, locale), [format, locale]);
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
    <span {...props} className={cn("vds-chart-value", className)}>
      <span ref={text} aria-hidden="true">{formatter(spring.current.x)}</span>
      <span className="vds-chart-sr">{formatter(value)}</span>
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
      <Icon size={14} stroke={2.25} aria-hidden="true" />
      {formatChange(change, locale)}
    </span>
  );
}
