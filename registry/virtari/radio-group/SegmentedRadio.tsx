import { controlText } from "../../lib/utils/controlText";
import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useRef, type ComponentRef, type Ref } from "react";
import * as RadioGroupPrimitive from "../../lib/primitives/radio-group";
import { useRadioDirection } from "./useRadioDirection";
import { useTileTravel } from "./useTileTravel";

export type SegmentedRadioSize = "sm" | "md" | "lg";

type PrimitiveRootProps = React.ComponentPropsWithoutRef<
  typeof RadioGroupPrimitive.Root
>;

export interface SegmentedRadioProps extends PrimitiveRootProps {
  size?: SegmentedRadioSize;
  error?: boolean;
  ref?: Ref<ComponentRef<typeof RadioGroupPrimitive.Root>>;
}

export function SegmentedRadio({
  size = "md",
  error = false,
  className,
  orientation = "horizontal",
  dir,
  disabled,
  ref,
  ...props
}: SegmentedRadioProps) {
  const rootRef = useRef<ComponentRef<typeof RadioGroupPrimitive.Root>>(null);
  const { direction, composedRef } = useRadioDirection(dir, useComposedRefs(rootRef, ref));
  useTileTravel(rootRef);
  return (
    <RadioGroupPrimitive.Root
      ref={composedRef}
      dir={direction}
      data-vds-dir={dir === undefined ? "" : undefined}
      orientation={orientation}
      disabled={disabled}
      aria-invalid={error || undefined}
      data-size={size}
      data-error={error ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      /* The track draws the corner the items have to be concentric with; see
         the host block in SegmentedRadio.css. */
      data-radius-host=""
      className={cn("vds-segmented-radio", className)}
      {...props}
    />
  );
}

export interface SegmentedRadioItemProps
  extends React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item> {
  ref?: Ref<ComponentRef<typeof RadioGroupPrimitive.Item>>;
}

export function SegmentedRadioItem({
  className,
  ref,
  children,
  ...props
}: SegmentedRadioItemProps) {
  return (
    <RadioGroupPrimitive.Item
      ref={ref}
      className={cn("vds-segmented-radio-item", className)}
      {...props}
    >
      {controlText(children, "vds-bidi")}
    </RadioGroupPrimitive.Item>
  );
}
