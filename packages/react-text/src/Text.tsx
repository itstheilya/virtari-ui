import { cn } from "@virtari-packages/utils";
import type { ElementType, ReactNode, Ref } from "react";
import { Slot } from "@virtari-packages/primitives/slot";
import { withSections } from "./sections";

/* ── Types ── */

export type TextSize = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9";
export type TextWeight = "normal" | "medium" | "semibold" | "bold";
export type TextTone =
  | "default"
  | "muted"
  | "subtle"
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "inherit";
export type TextAlign = "start" | "center" | "end" | "justify";
export type TextLeading = "none" | "tight" | "snug" | "normal" | "relaxed" | "loose";
export type TextWrap = "balance" | "pretty" | "nowrap";

export type TextElement = "p" | "span" | "div" | "label" | "strong" | "em";

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: TextElement;
  size?: TextSize;
  weight?: TextWeight;
  tone?: TextTone;
  align?: TextAlign;
  leading?: TextLeading;
  truncate?: boolean;
  wrap?: TextWrap;
  /** An icon before the text. It takes its size from the text, so give it none. */
  leftSection?: ReactNode;
  /** An icon after the text. */
  rightSection?: ReactNode;
  asChild?: boolean;
  /** Associates `as="label"` with a control id. */
  htmlFor?: string;
  ref?: Ref<HTMLElement>;
}

export function Text({
  as = "p",
  size = "3",
  weight,
  tone,
  align,
  leading,
  truncate = false,
  wrap,
  leftSection,
  rightSection,
  asChild = false,
  className,
  children,
  ref,
  ...props
}: TextProps) {
  const Comp: ElementType = asChild ? Slot : as;
  const sections = leftSection != null || rightSection != null;

  return (
    <Comp
      ref={ref}
      className={cn("vds-text", className)}
      data-size={size}
      data-weight={weight}
      data-tone={tone}
      data-align={align}
      data-leading={leading}
      data-truncate={truncate ? "true" : undefined}
      data-wrap={wrap}
      data-sections={sections ? "" : undefined}
      {...props}
    >
      {children == null && !sections ? children : withSections("vds-text", children, asChild, leftSection, rightSection, !sections && as === "div", props.dir)}
    </Comp>
  );
}
