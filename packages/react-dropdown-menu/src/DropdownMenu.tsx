import { cn, useComposedRefs, useDirection, useTravelingHighlight } from "@virtari-packages/utils";
import type { ComponentRef, Ref } from "react";
import * as DropdownMenuPrimitive from "@virtari-packages/primitives/dropdown-menu";
import { DirectionProvider } from "@virtari-packages/primitives/direction";

const HIGHLIGHTED = "[data-highlighted]";
const HIGHLIGHT_COLOR = "--dropdown-menu-item-bg-highlighted";

/* ── Root ──
 * Auto-threads the active text direction into the menu primitive so submenu placement,
 * focus traversal, and arrow-key navigation flip under RTL. Consumers can
 * still override by passing `dir`. */
export interface DropdownMenuProps
  extends React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root> {
  /** Reading direction. Defaults to the document's active direction. */
  dir?: "ltr" | "rtl";
}

export function DropdownMenu({ dir, ...props }: DropdownMenuProps) {
  const autoDir = useDirection();
  return (
    <DirectionProvider dir={dir ?? autoDir}>
      <DropdownMenuPrimitive.Root {...props} />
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
  ...props
}: DropdownMenuItemProps) {
  return (
    <DropdownMenuPrimitive.Item
      ref={ref}
      className={cn("vds-dropdown-menu-item", className)}
      {...props}
    />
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
      {children}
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

export function DropdownMenuSubContent({
  className,
  sideOffset = 4,
  ref,
  ...props
}: DropdownMenuSubContentProps) {
  const contentRef = useComposedRefs<HTMLDivElement>(useTravelingHighlight(HIGHLIGHTED, HIGHLIGHT_COLOR), ref);
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        ref={contentRef}
        sideOffset={sideOffset}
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
      className={cn("vds-dropdown-menu-label", className)}
      {...props}
    />
  );
}
