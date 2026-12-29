import { cn } from "../../lib/utils/cn";
import { controlText } from "../../lib/utils/controlText";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useLiquidPress } from "../../lib/utils/useLiquidPress";
import { useRef, useState, type ComponentRef, type Ref } from "react";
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
  onPressedChange,
  ...props
}: ToggleProps) {
  const localRef = useRef<ComponentRef<typeof TogglePrimitive.Root>>(null);
  const composedRef = useComposedRefs(ref, localRef);
  // Turned on, it swells once and settles.
  const [turnedOn, setTurnedOn] = useState(0);
  useLiquidPress(localRef, { body: true, pulse: turnedOn });
  return (
    <TogglePrimitive.Root
      ref={composedRef}
      className={cn("vds-toggle", className)}
      data-variant={variant}
      data-size={size}
      asChild={asChild}
      onPressedChange={(pressed) => {
        if (pressed) setTurnedOn((n) => n + 1);
        onPressedChange?.(pressed);
      }}
      {...props}
    >
      {asChild ? children : controlText(children, undefined, props.dir)}
    </TogglePrimitive.Root>
  );
}
