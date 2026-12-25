import { cn } from "@virtari-packages/utils";
import type { CSSProperties, Ref } from "react";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Fixed width (CSS value) */
  width?: string | number;
  /** Fixed height (CSS value) */
  height?: string | number;
  /** Render as a circle (sets border-radius to 50%) */
  circle?: boolean;
  /** `wave` passes a soft light over it, `none` holds it still. Default: `pulse`. Inside a `SkeletonGroup` the group moves instead. */
  animation?: "pulse" | "wave" | "none";
  ref?: Ref<HTMLDivElement>;
}

export function Skeleton({
  width,
  height,
  circle = false,
  animation = "pulse",
  className,
  style,
  ref,
  ...props
}: SkeletonProps) {
  return (
    <div
      ref={ref}
      className={cn("vds-skeleton", className)}
      data-circle={circle || undefined}
      data-animation={animation === "pulse" ? undefined : animation}
      style={
        {
          "--_skeleton-w": typeof width === "number" ? `${width}px` : width,
          "--_skeleton-h": typeof height === "number" ? `${height}px` : height,
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  );
}
