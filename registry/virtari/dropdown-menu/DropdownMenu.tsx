import { bidiText } from "../../lib/utils/bidiText";
import { controlText } from "../../lib/utils/controlText";
import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { useDirection } from "../../lib/utils/useDirection";
import { useTravelingHighlight } from "../../lib/utils/useTravelingHighlight";
import { useLayoutEffect, useState, type ComponentRef, type Ref } from "react";
import * as DropdownMenuPrimitive from "../../lib/primitives/dropdown-menu";
import { DirectionProvider } from "../../lib/primitives/direction";

const HIGHLIGHTED = "[data-highlighted]";
const HIGHLIGHT_COLOR = "--dropdown-menu-item-bg-highlighted";

/* Resolve menu placement and keyboard direction. Explicit dir takes precedence. */
export interface DropdownMenuProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root> {
  /** Reading direction. Defaults to the document's active direction. */
  dir?: "ltr" | "rtl";
}

export function DropdownMenu({ dir, ...props }: DropdownMenuProps) {
  const autoDir = useDirection();
  return (
    <DirectionProvider dir={dir ?? autoDir}>
      <DropdownMenuPrimitive.Root {...props} dir={dir} />
    </DirectionProvider>
  );
}

export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;
export const DropdownMenuGroup = DropdownMenuPrimitive.Group;

/* ── DropdownMenuContent ── */
export interface DropdownMenuContentProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content> {
  ref?: Ref<ComponentRef<typeof DropdownMenuPrimitive.Content>>;
}

export function DropdownMenuContent({
  className,
  sideOffset = 4,
  ref,
  ...props
}: DropdownMenuContentProps) {
  const contentRef = useComposedRefs<HTMLDivElement>(useTravelingHighlight(HIGHLIGHTED, HIGHLIGHT_COLOR), ref);
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={contentRef}
        sideOffset={sideOffset}
        className={cn("vds-dropdown-menu-content", className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

/* ── DropdownMenuItem ── */
export interface DropdownMenuItemProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> {
  ref?: Ref<ComponentRef<typeof DropdownMenuPrimitive.Item>>;
}

export function DropdownMenuItem({
  className,
  ref,
  children,
  ...props
}: DropdownMenuItemProps) {
  return (
    <DropdownMenuPrimitive.Item
      ref={ref}
      className={cn("vds-dropdown-menu-item", className)}
      {...props}
    >
      {props.asChild ? children : controlText(bidiText(children, "vds-bidi", props.dir), "vds-bidi", props.dir)}
    </DropdownMenuPrimitive.Item>
  );
}

/* ── Submenu ── */
export const DropdownMenuSub = DropdownMenuPrimitive.Sub;

export interface DropdownMenuSubTriggerProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> {
  ref?: Ref<ComponentRef<typeof DropdownMenuPrimitive.SubTrigger>>;
}

export function DropdownMenuSubTrigger({
  className,
  children,
  ref,
  ...props
}: DropdownMenuSubTriggerProps) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      ref={ref}
      className={cn("vds-dropdown-menu-item", className)}
      {...props}
    >
      {controlText(bidiText(children, "vds-bidi", props.dir), "vds-bidi", props.dir)}
      <svg
        className="vds-dropdown-menu-sub-chevron"
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4.5 3L7.5 6L4.5 9"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </DropdownMenuPrimitive.SubTrigger>
  );
}

export interface DropdownMenuSubContentProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent> {
  ref?: Ref<ComponentRef<typeof DropdownMenuPrimitive.SubContent>>;
}

const SCREEN_MARGIN = 8;

/**
 * On a phone a submenu can be too wide for either side of its parent. It then
 * slides over the parent, just far enough to stay on the screen: the offset
 * shrinks by what is missing on the roomier side, and may become negative.
 */
function useFittingOffset(sideOffset: number) {
  const [content, setContent] = useState<HTMLElement | null>(null);
  const [offset, setOffset] = useState(sideOffset);

  useLayoutEffect(() => {
    if (!content) return;
    const fit = () => {
      const trigger = document.getElementById(content.getAttribute("aria-labelledby") ?? "");
      if (!trigger) return;
      const { left, right } = trigger.getBoundingClientRect();
      const room = Math.max(left, document.documentElement.clientWidth - right) - SCREEN_MARGIN;
      setOffset(Math.min(sideOffset, Math.floor(room - content.offsetWidth)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [content, sideOffset]);

  return [offset, setContent] as const;
}

export function DropdownMenuSubContent({
  className,
  sideOffset = 4,
  ref,
  ...props
}: DropdownMenuSubContentProps) {
  const [offset, fitRef] = useFittingOffset(sideOffset);
  const contentRef = useComposedRefs<HTMLDivElement>(useTravelingHighlight(HIGHLIGHTED, HIGHLIGHT_COLOR), fitRef, ref);
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        ref={contentRef}
        sideOffset={offset}
        className={cn("vds-dropdown-menu-content", className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
}

/* ── DropdownMenuSeparator ── */
export interface DropdownMenuSeparatorProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator> {
  ref?: Ref<ComponentRef<typeof DropdownMenuPrimitive.Separator>>;
}

export function DropdownMenuSeparator({
  className,
  ref,
  ...props
}: DropdownMenuSeparatorProps) {
  return (
    <DropdownMenuPrimitive.Separator
      ref={ref}
      className={cn("vds-dropdown-menu-separator", className)}
      {...props}
    />
  );
}

/* ── DropdownMenuLabel ── */
export interface DropdownMenuLabelProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> {
  ref?: Ref<ComponentRef<typeof DropdownMenuPrimitive.Label>>;
}

export function DropdownMenuLabel({
  className,
  ref,
  ...props
}: DropdownMenuLabelProps) {
  return (
    <DropdownMenuPrimitive.Label
      ref={ref}
      className={cn("vds-dropdown-menu-label vds-bidi", className)}
      {...props} dir={props.dir ?? "auto"}
    />
  );
}
