import { cn } from "@virtari-packages/utils";
import type { CSSProperties, ComponentRef, Ref } from "react";
import * as ProgressPrimitive from "@virtari-packages/primitives/progress";

export type ProgressColor =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "accent"
  | "contrast";

export type ProgressVariant = "solid" | "striped" | "gradient";
export type ProgressSize = "xs" | "sm" | "md" | "lg" | "xl";
export type ProgressAnimation = "pulse" | "glow";

const PRESET_COLORS = new Set<string>([
  "primary",
  "success",
  "warning",
  "danger",
  "info",
  "accent",
  "contrast",
]);

export interface ProgressProps
  extends React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root> {
  ref?: Ref<ComponentRef<typeof ProgressPrimitive.Root>>;
  color?: ProgressColor | (string & {});
  variant?: ProgressVariant;
  size?: ProgressSize;
  animated?: boolean | ProgressAnimation;
  showLabel?: boolean;
}

export function Progress({
  className,
  value,
  max,
  color = "primary",
  variant,
  size = "md",
  animated,
  showLabel,
  style,
  ref,
  ...props
}: ProgressProps) {
  const isPreset = PRESET_COLORS.has(color);
  const dataColor = isPreset ? color : "custom";
  const customStyle: CSSProperties = isPreset
    ? {}
    : ({ "--progress-fill-color": color } as CSSProperties);

  const maximum = typeof max === "number" && max > 0 ? max : 100;
  const isDeterminate = typeof value === "number" && value >= 0 && value <= maximum;
  const percent = isDeterminate ? (value / maximum) * 100 : 0;

  const animatedValue =
    animated === true ? "pulse" : animated === false ? undefined : animated;

  const max = props.max && props.max > 0 ? props.max : 100;
  const percent = value == null ? 0 : Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <ProgressPrimitive.Root
      ref={ref}
      className={cn("vds-progress", className)}
      data-color={dataColor}
      data-variant={variant}
      data-size={size}
      data-animated={animatedValue}
      value={value}
      max={max}
      style={{ ...customStyle, ...style }}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className="vds-progress-indicator"
        style={{ "--_progress": `${percent}%` } as CSSProperties}
      />
      {showLabel && isDeterminate && (
        <span className="vds-progress-label" aria-hidden>
          {Math.round(percent)}%
        </span>
      )}
    </ProgressPrimitive.Root>
  );
}
