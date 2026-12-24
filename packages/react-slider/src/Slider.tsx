import { cn, useDirection } from "@virtari-packages/utils";
import type { ComponentRef, Ref } from "react";
import * as SliderPrimitive from "@virtari-packages/primitives/slider";
import { DirectionProvider } from "@virtari-packages/primitives/direction";

/* ── Slider ── */
export interface SliderProps
  extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  /** Accessible name per thumb. A range defaults to "Minimum" and "Maximum". */
  thumbLabels?: string[];
  ref?: Ref<ComponentRef<typeof SliderPrimitive.Root>>;
}

export function Slider({
  className,
  ref,
  value,
  defaultValue,
  min = 0,
  max = 100,
  minStepsBetweenThumbs = 1,
  dir,
  thumbLabels,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-valuetext": ariaValueText,
  ...props
}: SliderProps) {
  const thumbValues =
    Array.isArray(value)
      ? value
      : Array.isArray(defaultValue)
        ? defaultValue
        : [min];
  /* Auto-detect direction so the range fill anchors to inline-start and
     keyboard arrows mirror in RTL. DirectionProvider is the primitives' designated
     channel for passing direction down to primitives. Explicit `dir` wins. */
  const autoDir = useDirection();
  /* role="slider" lives on the thumb, so a lone thumb takes the consumer's
     name; several thumbs share it through a labelled group. */
  const isRange = thumbValues.length > 1;
  const hasGroupName = isRange && Boolean(ariaLabel || ariaLabelledBy);
  const thumbName = (index: number) => {
    const label = thumbLabels?.[index];
    if (label) return { "aria-label": label };
    return isRange ? {} : { "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy };
  };

  return (
    <DirectionProvider dir={dir ?? autoDir}>
      <SliderPrimitive.Root
        ref={ref}
        className={cn("vds-slider", className)}
        value={value}
        defaultValue={defaultValue}
        min={min}
        max={max}
        minStepsBetweenThumbs={minStepsBetweenThumbs}
        role={hasGroupName ? "group" : undefined}
        aria-label={isRange ? ariaLabel : undefined}
        aria-labelledby={isRange ? ariaLabelledBy : undefined}
        {...props}
      >
        <SliderPrimitive.Track className="vds-slider-track">
          <SliderPrimitive.Range className="vds-slider-range" />
        </SliderPrimitive.Track>
        {thumbValues.map((_, i) => (
          <SliderPrimitive.Thumb
            key={i}
            className="vds-slider-thumb"
            {...thumbName(i)}
            aria-describedby={ariaDescribedBy}
            aria-valuetext={isRange ? undefined : ariaValueText}
          />
        ))}
      </SliderPrimitive.Root>
    </DirectionProvider>
  );
}
