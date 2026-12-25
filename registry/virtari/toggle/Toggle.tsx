import { cn } from "../../lib/utils/cn";
import { controlText } from "../../lib/utils/controlText";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useLiquidPress } from "../../lib/utils/useLiquidPress";
import { useRef, type ComponentRef, type Ref } from "react";
import * as TogglePrimitive from "../../lib/primitives/toggle";

export type ToggleVariant = "default" | "outline";
export type ToggleSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";

export interface ToggleProps
  extends React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root> {
  variant?: ToggleVariant;
  /** Size preset — shares height ramp with Button, Input, Select */
  size?: ToggleSize;
  ref?: Ref<ComponentRef<typeof TogglePrimitive.Root>>;
}

export function Toggle({
  variant = "default",
  size = "md",
  className,
  asChild,
  children,
  ref,
  ...props
}: ToggleProps) {
  const localRef = useRef<ComponentRef<typeof TogglePrimitive.Root>>(null);
  const composedRef = useComposedRefs(ref, localRef);
  useLiquidPress(localRef);
  return (
    <TogglePrimitive.Root
      ref={composedRef}
      className={cn("vds-toggle", className)}
      data-variant={variant}
      data-size={size}
      asChild={asChild}
      {...props}
    >
      {asChild ? children : controlText(children)}
    </TogglePrimitive.Root>
  );
}
