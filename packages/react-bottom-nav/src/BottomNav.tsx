import { cn } from "@virtari-packages/utils";
import {
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type Ref,
} from "react";
import {
  BottomNavContext,
  type BottomNavContextValue,
  type BottomNavMatchStrategy,
  type BottomNavSize,
  type BottomNavVariant,
} from "./context";
import { useAutoHide } from "./useAutoHide";
import { useTravelIndicator } from "./use-travel-indicator";

export type { BottomNavVariant, BottomNavSize, BottomNavMatchStrategy };

export type BottomNavPosition = "fixed" | "sticky" | "static";

export interface BottomNavProps extends HTMLAttributes<HTMLElement> {
  /** Custom root tag. Defaults to the semantic `<nav>` landmark. */
  as?: ElementType;
  /** Visual style. */
  variant?: BottomNavVariant;
  /** Height ramp. All sizes meet the 44px touch minimum. */
  size?: BottomNavSize;
  /** CSS positioning. Default `"fixed"` — pins to the viewport bottom. */
  position?: BottomNavPosition;
  /**
   * Current app route / pathname. When matched against an item's `href`,
   * that item auto-receives `aria-current="page"` and `data-active="true"`.
   */
  currentPath?: string;
  /** How `currentPath` is compared to each item's `href`. Default `"exact"`. */
  matchStrategy?: BottomNavMatchStrategy;
  /**
   * Respect iOS home-bar safe-area inset. When `true` (default), the bar
   * adds `env(safe-area-inset-bottom)` to its block-end padding.
   */
  safeArea?: boolean;
  /**
   * When `true`, the bar translates out on scroll-down and returns on
   * scroll-up. Respects `prefers-reduced-motion`. Default `false`.
   */
  autoHide?: boolean;
  /**
   * Slide a shared-element indicator between items on active change.
   * Applies to `"material"` and `"underline"` variants, where a held pointer
   * can also drag it to another item. Default `true`.
   */
  animatedIndicator?: boolean;
  /**
   * Adds a drop shadow. Ignored for `"floating"` which is always elevated.
   */
  elevated?: boolean;
  /**
   * Carve a rounded arc out of the bar behind a centre FAB.
   * Set to `true` when you render `<BottomNavFab>` between items.
   */
  notch?: boolean;
  /** Controlled hidden state — overrides `autoHide`. */
  hidden?: boolean;
  ref?: Ref<HTMLElement>;
}

/**
 * Mobile bottom-navigation bar. Composes `<BottomNavItem>` children and an
 * optional `<BottomNavFab>`. All styling flows from CSS custom properties
 * declared in `BottomNav.tokens.css`; override any knob at call-site.
 */
export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(
  function BottomNav(
    {
      as,
      variant = "material",
      size = "md",
      position = "fixed",
      currentPath,
      matchStrategy = "exact",
      safeArea = true,
      autoHide = false,
      animatedIndicator = true,
      elevated = false,
      notch = false,
      hidden: hiddenProp,
      className,
      children,
      style,
      "aria-label": ariaLabel,
      ...rest
    },
    forwardedRef,
  ) {
    const Tag = (as ?? "nav") as ElementType;

    const localRef = useRef<HTMLElement | null>(null);
    const indicatorRef = useRef<HTMLSpanElement | null>(null);
    const setRef = useCallback(
      (node: HTMLElement | null) => {
        localRef.current = node;
        if (typeof forwardedRef === "function") forwardedRef(node);
        else if (forwardedRef)
          (forwardedRef as React.MutableRefObject<HTMLElement | null>).current =
            node;
      },
      [forwardedRef],
    );

    const autoHiddenFromScroll = useAutoHide(autoHide && hiddenProp == null);
    const isHidden = hiddenProp ?? autoHiddenFromScroll;

    const contextValue = useMemo<BottomNavContextValue>(
      () => ({ variant, size, currentPath, matchStrategy }),
      [variant, size, currentPath, matchStrategy],
    );

    const showSlidingIndicator =
      animatedIndicator && (variant === "material" || variant === "underline");

    useTravelIndicator(localRef, indicatorRef, showSlidingIndicator, variant);

    const mergedStyle: CSSProperties = {
      ...style,
      ...(safeArea
        ? null
        : { ["--bottom-nav-safe-area" as string]: "0px" }),
    };

    return (
      <BottomNavContext.Provider value={contextValue}>
        <Tag
          ref={setRef}
          className={cn("vds-bottom-nav", className)}
          style={mergedStyle}
          data-radius-host=""
          data-variant={variant}
          data-size={size}
          data-position={position}
          data-elevated={elevated || variant === "floating" ? "true" : undefined}
          data-has-fab-notch={notch ? "true" : undefined}
          data-hidden={isHidden ? "true" : undefined}
          data-animated-indicator={showSlidingIndicator ? "true" : undefined}
          aria-label={ariaLabel ?? "Bottom navigation"}
          {...rest}
        >
          {children}
          {showSlidingIndicator && (
            <span
              ref={indicatorRef}
              className="vds-bottom-nav__sliding-indicator"
              aria-hidden="true"
            />
          )}
        </Tag>
      </BottomNavContext.Provider>
    );
  },
);
