import { cn } from "../../lib/utils/cn";
import type { ComponentRef, Ref } from "react";
import * as LabelPrimitive from "../../lib/primitives/label";

/* ── Label ── */
export interface LabelProps
  extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> {
  ref?: Ref<ComponentRef<typeof LabelPrimitive.Root>>;
}

export function Label({ className, ref, ...props }: LabelProps) {
  return (
    <LabelPrimitive.Root
      ref={ref}
      className={cn("vds-label vds-bidi", className)}
      {...props} dir={props.dir ?? "auto"}
    />
  );
}
