# @virtari-packages/native-tabs API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Tabs` (export) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsList` (export) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsTrigger` (export) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsContent` (export) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `SelectionRoot` (export) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsProps` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsListProps` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsTriggerProps` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsContentProps` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsPanels` (export) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsPanelsMountStrategy` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsPanelsProps` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TABS_SIZES` (export) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `tabsPaint` (export) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsOrientation` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsSize` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.
- `TabsVariant` (type) from `@virtari-packages/native-tabs`; source: `native/packages/native-tabs/src/index.ts`.

## Source type declarations

Source: `native/packages/native-tabs/src/context.ts`

```tsx
export interface TabBox extends TravelBox { value: string; disabled: boolean }
```

Source: `native/packages/native-tabs/src/context.ts`

```tsx
export interface TabsContextValue {
  value: string | null;
  select: (value: string) => void;
  orientation: TabsOrientation;
  rtl: boolean;
  /** Tabs are `tab`. SegmentedControl reuses the list with `radio`. */
  itemRole: "tab" | "radio";
  disabled: boolean;
  readOnly: boolean;
  /** Which way the selection last moved, for the panel that arrives: 1 forward, -1 back, 0 before any change. */
  side: number;
  swipe: { enabled: boolean; threshold: number; maxOffset: number };
  /** Tab values in reading order, written by the list. */
  order: { current: string[] };
  current: SharedValue<string | null>;
  /** Tabs in reading order, written by the list and read by a swipe on the content. */
  boxes: SharedValue<TabBox[]>;
  /** A swipe on the content pulls the indicator from one tab toward another by this share, 0 to 1. */
  pull: SharedValue<number>;
  pullFrom: SharedValue<string | null>;
  pullTo: SharedValue<string | null>;
}
```

Source: `native/packages/native-tabs/src/context.ts`

```tsx
export function useTabs(): TabsContextValue;
```

Source: `native/packages/native-tabs/src/context.ts`

```tsx
export function neighbour(boxes: TabBox[], order: string[] | null, current: string | null, step: number): string | null;
```

Source: `native/packages/native-tabs/src/Tabs.tokens.ts`

```tsx
export type TabsVariant = "underline" | "line" | "pills" | "segmented" | "boxed" | "bordered" | "solid" | "soft" | "ghost";
```

Source: `native/packages/native-tabs/src/Tabs.tokens.ts`

```tsx
export type TabsSize = ControlSize;
```

Source: `native/packages/native-tabs/src/Tabs.tokens.ts`

```tsx
export type TabsOrientation = "horizontal" | "vertical";
```

Source: `native/packages/native-tabs/src/Tabs.tokens.ts`

```tsx
export type IndicatorShape = "edge" | "fill" | "box";
```

Source: `native/packages/native-tabs/src/Tabs.tokens.ts`

```tsx
export interface TabsPaint {
  gap: number;
  /** Padding of the track. Only the segmented track has any. */
  inset: number;
  trackFill: string;
  trackRadius: number;
  /** Laid into the glass of the track. */
  trackDye?: string;
  /** The side a hairline runs along, in reading terms. */
  rule: "after" | "before" | null;
  triggerRadius: number;
  triggerBorder: string | null;
  ink: string;
  inkActive: string;
  /** A label the indicator is partly under, or has become a clear lens over: ink made for a solid fill would be lost there. */
  inkRaised: string;
  shape: IndicatorShape;
  /** Which side an `edge` or the open side of a `box` is on. */
  side: "after" | "before";
  indicatorFill: string;
  indicatorBorder: string | null;
  indicatorRadius: number;
  indicatorShadow: string | null;
  ruleColor: string;
}
```

Source: `native/packages/native-tabs/src/Tabs.tokens.ts`

```tsx
export function tabsPaint(theme: Theme, variant: TabsVariant, vertical: boolean, glass = false, glassMode = false): TabsPaint;
```

Source: `native/packages/native-tabs/src/Tabs.tokens.ts`

```tsx
export function indicatorBox(paint: TabsPaint, vertical: boolean, rtl: boolean): (item: TravelBox) => TravelBox;
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export interface TabsProps extends Omit<ViewProps, "ref" | "role"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  orientation?: TabsOrientation;
  dir?: Direction;
  /** A vertical Tabs narrower than this many points lays out horizontally. */
  collapseAt?: number;
  /** A sideways swipe on the open panel goes to the next or previous tab. Horizontal only. For panels that slide as pages, use `TabsPanels`. */
  swipeable?: boolean;
  /** Points a swipe must cover. Default 60. */
  swipeThreshold?: number;
  /** The most the panel follows the finger. Default 80. */
  swipeMaxOffset?: number;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export function SelectionRoot({
  value: given, defaultValue, onValueChange, orientation: wanted = "horizontal", dir, collapseAt, swipeable = false,
  swipeThreshold = 60, swipeMaxOffset = 80, itemRole, disabled = false, readOnly = false, style, onLayout, children, ref, ...props
}: SelectionRootProps);
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export function Tabs(props: TabsProps);
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export interface TabsListProps extends Omit<ViewProps, "ref" | "role"> {
  variant?: TabsVariant;
  /** `md` is 44 points on touch. */
  size?: TabsSize;
  /** Tabs share the width equally. */
  fullWidth?: boolean;
  /** The indicator travels between tabs. Without it each tab paints its own. */
  animatedIndicator?: boolean;
  /** The indicator can be picked up and dragged to another tab. Default true. */
  draggable?: boolean;
  /** Keeps the selected tab in view when the list is wider than the screen. Default true. */
  autoScroll?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export function TabsList({ variant = "underline", ...props }: TabsListProps);
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export interface TabsTriggerProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild"> {
  value: string;
  children?: ReactNode;
}
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export function TabsTrigger({ value, disabled: ownDisabled, style, children, onPress, onLayout, accessibilityState, ...props }: TabsTriggerProps);
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export interface TabsContentProps extends Omit<ViewProps, "ref" | "role"> {
  value: string;
  /** Keeps the panel mounted while another tab is open, so its state survives. */
  forceMount?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-tabs/src/Tabs.tsx`

```tsx
export function TabsContent({ value, forceMount = false, ...props }: TabsContentProps);
```

Source: `native/packages/native-tabs/src/TabsPanels.tsx`

```tsx
export type TabsPanelsMountStrategy = "all" | "adjacent";
```

Source: `native/packages/native-tabs/src/TabsPanels.tsx`

```tsx
export interface TabsPanelsProps {
  children: ReactNode;
  /** Drag the panels sideways to change tab. Default true. */
  swipeable?: boolean;
  /** Points a drag must cover to change tab. A quick flick also does. Default 50. */
  swipeThreshold?: number;
  /** `adjacent` mounts only the open panel and the ones beside it, for heavy panels. */
  mountStrategy?: TabsPanelsMountStrategy;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-tabs/src/TabsPanels.tsx`

```tsx
export function TabsPanels({ children, swipeable = true, swipeThreshold = 50, mountStrategy = "all", style, ref }: TabsPanelsProps);
```

Source: `native/packages/native-tabs/src/useContentSwipe.ts`

```tsx
export interface ContentSwipeOptions {
  enabled: boolean;
  /** Panel values in order. Without it the order of the tabs is used. */
  order: string[] | null;
  /** Points a drag must cover to change the tab. A quick flick also does. */
  threshold: number;
  /** The most the content follows the finger, or 0 to follow it all the way. */
  maxOffset: number;
  /** Width of the swiped area. A drag this long moves the indicator one whole tab. */
  width: SharedValue<number>;
}
```

Source: `native/packages/native-tabs/src/useContentSwipe.ts`

```tsx
export function useContentSwipe({ enabled, order, threshold, maxOffset, width }: ContentSwipeOptions);
```

## Source files

- `native/packages/native-tabs/src/context.ts`
- `native/packages/native-tabs/src/index.ts`
- `native/packages/native-tabs/src/Tabs.tokens.ts`
- `native/packages/native-tabs/src/Tabs.tsx`
- `native/packages/native-tabs/src/TabsPanels.tsx`
- `native/packages/native-tabs/src/useContentSwipe.ts`
- `native/packages/native-tabs/package.json`
