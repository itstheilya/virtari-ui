import { cn } from "@virtari-packages/utils";
import type { Ref } from "react";

export interface SkeletonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

/** One wave of light over every skeleton inside, so a whole layout loads as one. Hidden from readers: say on the region that it is busy. */
export function SkeletonGroup({ className, ref, ...props }: SkeletonGroupProps) {
  return <div ref={ref} aria-hidden="true" className={cn("vds-skeleton-group", className)} {...props} />;
}
