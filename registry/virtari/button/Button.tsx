import { LiquidSwap, useLiquidEnter } from "../../lib/utils/liquidSwap";
import { cn } from "../../lib/utils/cn";
import { controlText } from "../../lib/utils/controlText";
import { liquidSettle } from "../../lib/utils/liquidMotion";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useLiquidPress } from "../../lib/utils/useLiquidPress";
import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import { Slot } from "../../lib/primitives/slot";
import { ButtonGroupContext } from "./context";

/** Intent palette — orthogonal to variant. Picks the hue family. */
export type ButtonColor =
  | "primary"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "accent"
  | "contrast";

/** Appearance — solid fill, bordered, text-only, tinted, or inline link. */
export type ButtonVariant =
  | "solid"
  | "outline"
  | "ghost"
  | "soft"
  | "link"
  /** @deprecated Use `color="danger"` instead. Maps to solid + danger at runtime. */
  | "destructive";

/**
 * Button size presets.
 *
 * Minimum heights: 2xs 24px, xs 28px, sm 32px, md 36px, lg 40px,
 * xl 44px, 2xl 52px, 3xl 64px with the default root font size.
 * Prefer xl+ for touch interfaces. Height alone does not establish target
 * size compliance: width, spacing, context and inline-link exceptions matter.
 */
export type ButtonSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

/** Visual effects — requires importing `@virtari-packages/react-button/styles/effects` */
export type ButtonEffect = "shine" | "raised" | "glow" | "glass" | "outline-glow" | "candy";

/** Attention animations — requires importing `@virtari-packages/react-button/styles/animations` */
export type ButtonAnimation = "pulse" | "bounce" | "shake" | "jiggle";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Hue/intent. Orthogonal to variant. */
  color?: ButtonColor;
  /** Visual style variant */
  variant?: ButtonVariant;
  /** Size preset */
  size?: ButtonSize;
  /** Render as child element (polymorphic via Slot) */
  asChild?: boolean;
  /** Show loading spinner and disable interaction */
  loading?: boolean;
  /** Accessible label for loading state (announced by screen readers) */
  loadingText?: string;
  /** Element placed before children (icon, badge, etc.) */
  leftSection?: ReactNode;
  /** Element placed after children */
  rightSection?: ReactNode;
  /** Explicit square icon geometry; useful for opaque custom icon components. */
  iconOnly?: boolean;
  /** Take full width of parent */
  fullWidth?: boolean;
  /** Visual effect (requires effects CSS import) */
  effect?: ButtonEffect;
  /** Attention animation (requires animations CSS import) */
  animation?: ButtonAnimation;
  /**
   * `"success"` swells the button once and draws a check in its leading icon
   * slot (in place of the icon of an icon-only button). The check is
   * decoration: say what succeeded in the label or `aria-label`. Clear it
   * yourself when the moment has passed.
   */
  status?: "success";
}

const check = (
  <svg key="vds-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    <path className="vds-button-check" pathLength={1} d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);

/** The label as one string when it is nothing but text, so a change can be spelled out. */
function plainText(node: ReactNode): string | null {
  const parts = Children.toArray(node);
  return parts.length > 0 && parts.every((part) => typeof part === "string" || typeof part === "number") ? parts.join("") : null;
}

function hasReadableText(node: ReactNode, namedOpaqueIcon = false): boolean {
  return Children.toArray(node).some((child) => {
    if (typeof child === "string") return child.trim().length > 0;
    if (typeof child === "number") return true;
    if (isValidElement<{ children?: ReactNode }>(child)) {
      if (child.type === "svg") return false;
      // An opaque component may render text. Do not classify it as an icon
      // just because its rendered children are not visible to React here.
      if (typeof child.type !== "string" && child.props.children == null) return !namedOpaqueIcon;
      return hasReadableText(child.props.children, namedOpaqueIcon);
    }
    return false;
  });
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({
  color: colorProp,
  variant: variantProp,
  size: sizeProp,
  asChild = false,
  loading = false,
  loadingText = "Loading",
  leftSection,
  rightSection,
  fullWidth = false,
  iconOnly: iconOnlyProp,
  effect,
  animation,
  status,
  disabled: disabledProp,
  className,
  children,
  ...props
}, forwardedRef) {
  // Inherit from ButtonGroup when props are omitted; own props still win.
  const group = useContext(ButtonGroupContext);
  const color = colorProp ?? group?.color ?? "primary";
  const variant = variantProp ?? group?.variant ?? "solid";
  const size = sizeProp ?? group?.size ?? "md";
  const disabled = disabledProp ?? group?.disabled ?? false;

  const isDisabled = disabled || loading;

  // Raised, candy and the attention animations already use `translate`; an
  // attached group moves as one body, driven by ButtonGroup.
  const localRef = useRef<HTMLButtonElement>(null);
  const composedRef = useComposedRefs(forwardedRef, localRef);
  const pull = variant !== "link" && effect !== "raised" && effect !== "candy" && !animation && !group?.attached;
  const success = status === "success";
  const wins = useRef({ count: 0, was: success });
  if (wins.current.was !== success) wins.current = { count: wins.current.count + Number(success), was: success };
  useLiquidPress(localRef, { pull, body: !group?.attached, content: ":scope > .vds-button-content", fit: true, pulse: wins.current.count });

  // Backward compat: variant="destructive" -> color="danger" + variant="solid".
  const resolvedColor = variant === "destructive" ? "danger" : color;
  const resolvedVariant = variant === "destructive" ? "solid" : variant;
  const slotChild = asChild && isValidElement<React.HTMLAttributes<HTMLElement> & { disabled?: boolean }>(children) ? children : null;
  const contentChildren = slotChild ? slotChild.props.children : children;
  const textDir = slotChild?.props.dir ?? props.dir;
  const hasAccessibleName = Boolean(props['aria-label'] || props['aria-labelledby'] || slotChild?.props['aria-label'] || slotChild?.props['aria-labelledby']);
  const hasTextContent = hasReadableText(contentChildren, hasAccessibleName && Children.count(contentChildren) === 1);
  const hasBareVisualChild = Children.toArray(contentChildren).length > 0 && !hasTextContent;
  const visualSlotCount =
    Number(Boolean(leftSection)) +
    Number(Boolean(rightSection)) +
    Number(hasBareVisualChild);
  const iconOnly = iconOnlyProp ?? (visualSlotCount === 1 && !hasTextContent);

  // The check takes the leading icon's place; alone in an icon-only button it takes the icon's.
  const checkAsLabel = success && iconOnly && hasBareVisualChild;
  const start = success && !checkAsLabel ? check : leftSection;
  const label = checkAsLabel ? check : contentChildren;
  const text = plainText(label);
  const startRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const endRef = useRef<HTMLSpanElement>(null);
  // An icon that becomes another comes in out of a soft blur; text is spelled out by LiquidSwap.
  useLiquidEnter(startRef, start);
  useLiquidEnter(labelRef, text === null && Children.count(label) === 1 ? label : null);
  useLiquidEnter(endRef, rightSection);

  // A toggle that has just been chosen settles into place.
  const chosen = props["aria-pressed"] === true || props["aria-pressed"] === "true";
  const wasChosen = useRef(chosen);
  useEffect(() => {
    if (chosen && !wasChosen.current) liquidSettle(localRef.current?.querySelector<HTMLElement>(":scope > .vds-button-content") ?? null);
    wasChosen.current = chosen;
  }, [chosen]);

  const buttonContent = (
    <>
      <span className="vds-button-light" aria-hidden="true"><span className="vds-button-sheen" /></span>
      <span className="vds-button-content">
        {start && (
          <span ref={startRef} className="vds-button-section" data-position="start">
            {start}
          </span>
        )}
        {label != null ? (
          <span ref={labelRef} className="vds-button-label">
            {text !== null
              ? text.trim() && <span dir={textDir ?? "auto"} className="vds-control-text"><LiquidSwap>{text}</LiquidSwap></span>
              : controlText(label, undefined, textDir)}
          </span>
        ) : null}
        {rightSection && (
          <span ref={endRef} className="vds-button-section" data-position="end">
            {rightSection}
          </span>
        )}
      </span>
      {loading && <span className="vds-button-spinner" aria-hidden="true" />}
    </>
  );

  return (
    <>
      {asChild ? (
        <Slot
          ref={composedRef}
          className={cn("vds-button", className)}
          data-color={resolvedColor}
          data-variant={resolvedVariant}
          data-size={size}
          data-full-width={fullWidth || undefined}
          data-effect={effect || undefined}
          data-animation={animation || undefined}
          data-icon-only={iconOnly || undefined}
          data-status={status}
          aria-busy={loading || undefined}
          aria-disabled={isDisabled || undefined}
          aria-label={loading && !hasTextContent ? loadingText : undefined}
          {...props}
          onClickCapture={(event) => {
            if (isDisabled) { event.preventDefault(); event.stopPropagation(); return; }
            props.onClickCapture?.(event as unknown as React.MouseEvent<HTMLButtonElement>);
          }}
        >
          {slotChild ? cloneElement(slotChild, {
            'aria-busy': loading || slotChild.props['aria-busy'],
            'aria-disabled': isDisabled || slotChild.props['aria-disabled'],
            ...(isDisabled ? { tabIndex: -1 } : {}),
            ...(slotChild.type === 'button' ? { disabled: isDisabled || slotChild.props.disabled } : {}),
          }, buttonContent) : children}
        </Slot>
      ) : (
        <button
          ref={composedRef}
          className={cn("vds-button", className)}
          data-color={resolvedColor}
          data-variant={resolvedVariant}
          data-size={size}
          data-full-width={fullWidth || undefined}
          data-effect={effect || undefined}
          data-animation={animation || undefined}
          data-icon-only={iconOnly || undefined}
          data-status={status}
          disabled={isDisabled}
          aria-busy={loading || undefined}
          aria-disabled={isDisabled || undefined}
          aria-label={loading && !hasTextContent ? loadingText : undefined}
          {...props}
        >
          {buttonContent}
        </button>
      )}
      {loading && (
        <span className="vds-sr-only" role="status" aria-live="polite">
          {loadingText}
        </span>
      )}
    </>
  );
});

Button.displayName = "Button";
