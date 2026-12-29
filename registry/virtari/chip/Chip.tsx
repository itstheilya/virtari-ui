import { bidiText } from "../../lib/utils/bidiText";
import { cn } from "../../lib/utils/cn";
import { controlText } from "../../lib/utils/controlText";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useLiquidPress } from "../../lib/utils/useLiquidPress";
import { cloneElement, createContext, isValidElement, useContext, useRef, type ReactNode, type Ref } from "react";
import { Slot } from "../../lib/primitives/slot";

/* ── Types ── */

export type ChipVariant =
  | "default"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info";
export type ChipSize = "sm" | "md" | "lg";
export type ChipAppearance = "soft" | "solid" | "outline";

/* ── Chip ── */

const ChipDisabledContext = createContext(false);

export interface ChipProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: ChipVariant;
  size?: ChipSize;
  appearance?: ChipAppearance;
  interactive?: boolean;
  disabled?: boolean;
  asChild?: boolean;
  /**
   * Plays the chip in or out, for lists that add and remove chips. After
   * `"exit"`, unmount it in `onAnimationEnd`; with reduced motion no animation
   * runs, so unmount it directly.
   */
  motion?: "enter" | "exit";
  ref?: Ref<HTMLSpanElement>;
}

export function Chip({
  variant = "default",
  size = "md",
  appearance = "soft",
  interactive = false,
  disabled = false,
  asChild = false,
  motion,
  className,
  ref,
  children,
  ...props
}: ChipProps) {
  const Comp = asChild ? Slot : "span";
  const pressable = interactive || (asChild && isValidElement(children) && children.type !== "span" && children.type !== "div");
  const localRef = useRef<HTMLSpanElement>(null);
  const composedRef = useComposedRefs(ref, localRef);
  useLiquidPress(localRef, { disabled: disabled || !pressable, body: true, ignore: ".vds-chip-remove" });

  return (
    <ChipDisabledContext.Provider value={disabled}>
    <Comp
      ref={composedRef}
      className={cn("vds-chip", className)}
      data-variant={variant}
      data-size={size}
      data-appearance={appearance}
      data-interactive={interactive ? "true" : undefined}
      data-motion={motion}
      aria-disabled={disabled || undefined}
      {...props}
    >{asChild && isValidElement<{children?: ReactNode; disabled?: boolean}>(children)
      ? cloneElement(children, disabled && children.type === "button" ? { disabled: true } : {}, controlText(children.props.children))
      : asChild ? children : controlText(children)}</Comp>
    </ChipDisabledContext.Provider>
  );
}

/* ── ChipIcon ── */

export interface ChipIconProps extends React.HTMLAttributes<HTMLSpanElement> {
  asChild?: boolean;
  ref?: Ref<HTMLSpanElement>;
}

export function ChipIcon({
  asChild = false,
  className,
  ref,
  ...props
}: ChipIconProps) {
  const Comp = asChild ? Slot : "span";

  return (
    <Comp
      ref={ref}
      className={cn("vds-chip-icon", className)}
      aria-hidden="true"
      {...props}
    />
  );
}

/* ── ChipLabel ── */

export interface ChipLabelProps extends React.HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
}

export function ChipLabel({ className, ref, children, ...props }: ChipLabelProps) {
  const text = bidiText(children);
  return (
    <span
      ref={ref}
      className={cn("vds-chip-label", className)}
      {...props}
    >{text === children ? controlText(children) : <span className="vds-bidi">{text}</span>}</span>
  );
}

/* ── ChipRemove ── */

export interface ChipRemoveProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  asChild?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function ChipRemove({
  asChild = false,
  className,
  type,
  "aria-label": ariaLabel,
  children,
  disabled,
  ref,
  ...props
}: ChipRemoveProps) {
  const chipDisabled = useContext(ChipDisabledContext);
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      ref={ref}
      type={asChild ? undefined : (type ?? "button")}
      className={cn("vds-chip-remove", className)}
      aria-label={ariaLabel ?? "Remove"}
      disabled={disabled ?? (asChild ? undefined : chipDisabled || undefined)}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M18 6L6 18M6 6l12 12" />
        </svg>
      )}
    </Comp>
  );
}
