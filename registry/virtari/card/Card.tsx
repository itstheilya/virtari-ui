import { bidiText } from "../../lib/utils/bidiText";
import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useLiquidPress } from "../../lib/utils/useLiquidPress";
import { useRef } from "react";
import { useNestedCardRadius } from "./useNestedCardRadius";
import type { Ref } from "react";

export type CardVariant = "surface" | "outline" | "soft" | "ghost";
export type CardSize = "sm" | "md" | "lg";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  size?: CardSize;
  interactive?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function Card({
  variant = "surface",
  size = "md",
  interactive = false,
  className,
  ref,
  ...props
}: CardProps) {
  const localRef = useRef<HTMLDivElement>(null);
  const composedRef = useComposedRefs(ref, localRef);
  useNestedCardRadius(localRef);
  // A card holds content, so it is lit and pressed but never pulled.
  useLiquidPress(localRef, { pull: false, disabled: !interactive });
  return (
    <div
      ref={composedRef}
      className={cn("vds-card", className)}
      data-radius-host=""
      data-variant={variant !== "surface" ? variant : undefined}
      data-size={size !== "md" ? size : undefined}
      data-interactive={interactive || undefined}
      {...props}
    />
  );
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

export function CardHeader({ className, ref, ...props }: CardHeaderProps) {
  return (
    <div
      ref={ref}
      className={cn("vds-card-header", className)}
      {...props}
    />
  );
}

export interface CardTitleProps
  extends React.HTMLAttributes<HTMLHeadingElement> {
  ref?: Ref<HTMLHeadingElement>;
}

export function CardTitle({ className, ref, ...props }: CardTitleProps) {
  return (
    <h3
      ref={ref}
      className={cn("vds-card-title vds-bidi", className)}
      {...props} dir={props.dir ?? "auto"}
      children={bidiText(props.children)}
    />
  );
}

export interface CardDescriptionProps
  extends React.HTMLAttributes<HTMLParagraphElement> {
  ref?: Ref<HTMLParagraphElement>;
}

export function CardDescription({
  className,
  ref,
  ...props
}: CardDescriptionProps) {
  return (
    <p
      ref={ref}
      className={cn("vds-card-description vds-bidi", className)}
      {...props} dir={props.dir ?? "auto"}
      children={bidiText(props.children)}
    />
  );
}

export interface CardContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

export function CardContent({ className, ref, ...props }: CardContentProps) {
  return (
    <div
      ref={ref}
      className={cn("vds-card-content", className)}
      {...props}
    />
  );
}

export interface CardFooterProps
  extends React.HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}

export function CardFooter({ className, ref, ...props }: CardFooterProps) {
  return (
    <div
      ref={ref}
      className={cn("vds-card-footer", className)}
      {...props}
    />
  );
}
