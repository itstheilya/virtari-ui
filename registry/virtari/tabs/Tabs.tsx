import { bidiText } from "../../lib/utils/bidiText";
import { cn } from "../../lib/utils/cn";
import { controlText } from "../../lib/utils/controlText";
import { useDirection } from "../../lib/utils/useDirection";
import { useDirection as usePrimitiveDirection } from "../../lib/primitives/direction";
import {
  useContext,
  useRef,
  useState,
  type ComponentRef,
  type Ref,
  type RefObject,
} from "react";
import * as TabsPrimitive from "../../lib/primitives/tabs";
import { useTabsIndicator } from "./use-tabs-indicator";
import { useTabsDirection } from "./use-tabs-direction";
import { useTabsSwipe } from "./use-tabs-swipe";
import { useTabsAutoScroll } from "./use-tabs-auto-scroll";
import { TabsLinkContext, type TabsLink } from "./tabs-link";
import {
  useResponsiveOrientation,
  type TabsOrientation,
} from "./use-responsive-orientation";

export type TabsVariant =
  | "underline"
  | "line"
  | "pills"
  | "segmented"
  | "boxed"
  | "bordered"
  | "solid"
  | "soft"
  | "ghost";

export type TabsSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as RefObject<T | null>).current = node;
    }
  };
}

/* Root */
export interface TabsProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> {
  /** Collapse `orientation="vertical"` back to horizontal when the Tabs
   *  container is narrower than this (in px). Pass `undefined` to disable. */
  collapseAt?: number;
  /** Enable touch swipe on the active content to switch to prev/next tab.
   *  Only active in horizontal orientation. */
  swipeable?: boolean;
  /** Minimum horizontal drag (px) to commit a swipe. Default 60. */
  swipeThreshold?: number;
  /** Max visual translation (px) while dragging. Default 80. */
  swipeMaxOffset?: number;
  ref?: Ref<ComponentRef<typeof TabsPrimitive.Root>>;
}

export function Tabs({
  className,
  orientation = "horizontal",
  dir,
  collapseAt,
  swipeable = false,
  swipeThreshold = 60,
  swipeMaxOffset = 80,
  ref,
  ...props
}: TabsProps) {
  const rootRef = useRef<ComponentRef<typeof TabsPrimitive.Root>>(null);
  const parentRef = useRef<Element | null>(null);
  const inheritedDirection = useDirection(parentRef);
  const direction = usePrimitiveDirection(dir, inheritedDirection);

  const effectiveOrientation = useResponsiveOrientation(
    rootRef,
    orientation as TabsOrientation,
    collapseAt,
  );

  const [link] = useState<TabsLink>(() => ({ indicator: null, panels: null }));
  useTabsDirection(rootRef);
  useTabsSwipe(rootRef, {
    enabled: swipeable && effectiveOrientation === "horizontal",
    threshold: swipeThreshold,
    maxOffset: swipeMaxOffset,
  });

  return (
    <TabsLinkContext.Provider value={link}>
      <TabsPrimitive.Root
        ref={mergeRefs(rootRef, ref, node => { parentRef.current = node?.parentElement ?? null; })}
        dir={direction}
        data-vds-dir={dir === undefined ? "" : undefined}
        orientation={effectiveOrientation}
        className={cn("vds-tabs", className)}
        {...props}
      />
    </TabsLinkContext.Provider>
  );
}

/* List */
export interface TabsListProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.List> {
  variant?: TabsVariant;
  size?: TabsSize;
  fullWidth?: boolean;
  animatedIndicator?: boolean;
  /** Hold the active tab (with a mouse, any tab) and drag the selection to
   *  another one. Needs `animatedIndicator`. Default `true`. */
  draggableIndicator?: boolean;
  /** When the list overflows, auto-scroll the active trigger into view
   *  (centered) so it's never clipped. Default `true`. */
  autoScroll?: boolean;
  ref?: Ref<ComponentRef<typeof TabsPrimitive.List>>;
}

export function TabsList({
  className,
  variant = "underline",
  size = "md",
  fullWidth,
  animatedIndicator = true,
  draggableIndicator = true,
  autoScroll = true,
  ref,
  ...props
}: TabsListProps) {
  const innerRef = useRef<ComponentRef<typeof TabsPrimitive.List>>(null);
  useTabsIndicator(innerRef, animatedIndicator, draggableIndicator, useContext(TabsLinkContext));
  useTabsAutoScroll(innerRef, autoScroll);

  return (
    <TabsPrimitive.List
      ref={mergeRefs(innerRef, ref)}
      className={cn("vds-tabs-list", className)}
      data-radius-host=""
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth ? "true" : undefined}
      data-animated={animatedIndicator ? "true" : undefined}
      {...props}
    />
  );
}

/* Trigger */
export interface TabsTriggerProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> {
  ref?: Ref<ComponentRef<typeof TabsPrimitive.Trigger>>;
}

export function TabsTrigger({
  children,
  className,
  ref,
  ...props
}: TabsTriggerProps) {
  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn("vds-tabs-trigger", className)}
      {...props}
    >
      <span className="vds-tabs-trigger-content">{controlText(bidiText(children, "vds-control-text", props.dir), undefined, props.dir)}</span>
    </TabsPrimitive.Trigger>
  );
}

/* Content */
export interface TabsContentProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content> {
  ref?: Ref<ComponentRef<typeof TabsPrimitive.Content>>;
}

export function TabsContent({ className, ref, ...props }: TabsContentProps) {
  return (
    <TabsPrimitive.Content
      ref={ref}
      className={cn("vds-tabs-content", className)}
      {...props}
    />
  );
}
