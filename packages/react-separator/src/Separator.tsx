import { cn } from "@virtari-packages/utils";
import { useId, type ComponentRef, type Ref } from "react";
import * as SeparatorPrimitive from "@virtari-packages/primitives/separator";

/* ── Separator ── */
export interface SeparatorProps
  extends React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root> {
  label?: React.ReactNode;
  ref?: Ref<ComponentRef<typeof SeparatorPrimitive.Root>>;
}

export function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  label,
  ref,
  ...props
}: SeparatorProps) {
  const labelId = useId();
  if (label && orientation === "horizontal") {
    return (
      <div
        ref={ref as Ref<HTMLDivElement>}
        role={decorative ? "none" : "separator"}
        aria-orientation={decorative ? undefined : "horizontal"}
        aria-labelledby={decorative || props["aria-label"] ? undefined : labelId}
        className={cn("vds-separator vds-separator--labeled", className)}
        data-orientation="horizontal"
        {...props}
      >
        <span className="vds-separator__line" aria-hidden="true" />
        <span id={labelId} dir={props.dir ?? "auto"} className="vds-separator__label vds-bidi">{label}</span>
        <span className="vds-separator__line" aria-hidden="true" />
      </div>
    );
  }

  return (
    <SeparatorPrimitive.Root
      ref={ref}
      decorative={decorative}
      orientation={orientation}
      className={cn("vds-separator", className)}
      {...props}
    />
  );
}
