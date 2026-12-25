import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useDirection } from "../../lib/utils/useDirection";
import { useRef, useState, type ComponentRef, type ReactNode, type Ref } from "react";
import * as SliderPrimitive from "../../lib/primitives/slider";
import { DirectionProvider } from "../../lib/primitives/direction";
import { useSliderGlide } from "./useSliderGlide";

/* ── Slider ── */
export interface SliderProps
  extends React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> {
  /** Accessible name per thumb. A range defaults to "Minimum" and "Maximum". */
  thumbLabels?: string[];
  /**
   * Shows the value above a thumb while it is held or reached by keyboard. Pass
   * a function to format it. The text is visual only: pair a formatted value
   * with the same wording in your label or `aria-valuetext`.
   */
  showValue?: boolean | ((value: number) => ReactNode);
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
  showValue = false,
  onValueChange,
  ...props
}: SliderProps) {
  const thumbValues =
    Array.isArray(value)
      ? value
      : Array.isArray(defaultValue)
        ? defaultValue
        : [min];
  const [internalValue, setInternalValue] = useState(defaultValue ?? [min]);
  const shownValues = value ?? internalValue;
  const rootRef = useRef<ComponentRef<typeof SliderPrimitive.Root>>(null);
  const composedRef = useComposedRefs(rootRef, ref);
  useSliderGlide(rootRef);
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
        ref={composedRef}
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
        onValueChange={(next) => {
          setInternalValue(next);
          onValueChange?.(next);
        }}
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
          >
            {showValue && shownValues[i] !== undefined ? (
              <span className="vds-slider-value" aria-hidden="true">
                {typeof showValue === "function" ? showValue(shownValues[i]) : shownValues[i]}
              </span>
            ) : null}
          </SliderPrimitive.Thumb>
        ))}
      </SliderPrimitive.Root>
    </DirectionProvider>
  );
}
