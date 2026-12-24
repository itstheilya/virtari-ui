import type { Theme } from "@virtari-packages/native-core";

export type PopoverSize = "sm" | "md" | "lg" | "xl";

/** A size is the widest it may grow. It hugs its content below that. */
export function popoverMetrics({ layout, space }: Theme, size: PopoverSize) {
  return {
    min: space[48],
    max: { sm: space[64], md: layout.surfaceWidthXs, lg: layout.surfaceWidthSm, xl: layout.surfaceWidthMd }[size],
    padding: size === "sm" ? space[3] : space[4],
  };
}

export const POPOVER_MOTION = { spring: "slide", enter: 0.88, exit: 0.94, time: 120 } as const;
