# @virtari-packages/native-scroll-area API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `ScrollArea` (export) from `@virtari-packages/native-scroll-area`; source: `native/packages/native-scroll-area/src/index.ts`.
- `ScrollAreaLabels` (type) from `@virtari-packages/native-scroll-area`; source: `native/packages/native-scroll-area/src/index.ts`.
- `ScrollAreaProps` (type) from `@virtari-packages/native-scroll-area`; source: `native/packages/native-scroll-area/src/index.ts`.
- `ScrollAreaArrow` (export) from `@virtari-packages/native-scroll-area`; source: `native/packages/native-scroll-area/src/index.ts`.
- `ScrollAreaArrowProps` (type) from `@virtari-packages/native-scroll-area`; source: `native/packages/native-scroll-area/src/index.ts`.

## Source type declarations

Source: `native/packages/native-scroll-area/src/EdgeFade.tsx`

```tsx
export type PhysicalEdge = "left" | "right" | "top" | "bottom";
```

Source: `native/packages/native-scroll-area/src/EdgeFade.tsx`

```tsx
export function EdgeFade({ edge, size, color, amount }: { edge: PhysicalEdge; size: number; color: string; amount: SharedValue<number> | 1 });
```

Source: `native/packages/native-scroll-area/src/Marquee.tsx`

```tsx
export interface MarqueeProps {
  seconds: number;
  reverse: boolean;
  mask: number;
  maskColor: string;
  pauseLabel: string;
  playLabel: string;
  children: ReactNode;
}
```

Source: `native/packages/native-scroll-area/src/Marquee.tsx`

```tsx
export function Marquee({ seconds, reverse, mask, maskColor, pauseLabel, playLabel, children }: MarqueeProps);
```

Source: `native/packages/native-scroll-area/src/ScrollArea.tsx`

```tsx
export interface ScrollAreaLabels { start: string; end: string; pause: string; play: string }
```

Source: `native/packages/native-scroll-area/src/ScrollArea.tsx`

```tsx
export interface ScrollAreaProps extends Omit<ViewProps, "ref"> {
  /** `both` scrolls freely and takes no mask, arrows or marquee. */
  orientation?: "vertical" | "horizontal" | "both";
  /** The scroll view, to read or restore the position. */
  viewportRef?: Ref<ScrollViewRef>;
  /** Anything a React Native `ScrollView` takes. */
  viewportProps?: Omit<ScrollViewProps, "children" | "horizontal">;
  /** Fades content at an edge that has more behind it. A number is the width in points. */
  mask?: boolean | number;
  /** What the content fades into. Set it when the area is not on the page background. */
  maskColor?: string;
  /** Buttons at both ends of a single axis. */
  arrows?: boolean;
  arrowPlacement?: "outer" | "inner";
  /** Points per press, or `page` for most of what is visible. */
  arrowStep?: number | "page";
  onEndReached?: () => void;
  /** Points before the end at which `onEndReached` runs. */
  endThreshold?: number;
  /** Content that drifts in a loop. It comes with a pause button. */
  marquee?: boolean;
  /** Seconds for the content to pass once. */
  marqueeDuration?: number;
  /** `reverse` drifts against the reading direction. */
  marqueeDirection?: "normal" | "reverse";
  hideScrollbar?: boolean;
  /** Spoken names of the built-in buttons. */
  labels?: Partial<ScrollAreaLabels>;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-scroll-area/src/ScrollArea.tsx`

```tsx
export function ScrollArea({
  orientation = "vertical", viewportRef, viewportProps, mask = false, maskColor, arrows = false, arrowPlacement = "outer", arrowStep = "page",
  onEndReached, endThreshold = 0, marquee = false, marqueeDuration = MARQUEE_SECONDS, marqueeDirection = "normal", hideScrollbar = false, labels,
  children, style, ...props
}: ScrollAreaProps);
```

Source: `native/packages/native-scroll-area/src/ScrollAreaArrow.tsx`

```tsx
export interface ScrollAreaArrowProps {
  /** The end it scrolls toward, in reading direction. */
  side: "start" | "end";
  orientation: "vertical" | "horizontal";
  /** Spoken name. */
  label?: string;
  /** Nothing further that way. The button stays reachable, so focus is not lost. */
  disabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-scroll-area/src/ScrollAreaArrow.tsx`

```tsx
export function ScrollAreaArrow({ side, orientation, label, disabled = false, onPress, style }: ScrollAreaArrowProps);
```

## Source files

- `native/packages/native-scroll-area/src/EdgeFade.tsx`
- `native/packages/native-scroll-area/src/index.ts`
- `native/packages/native-scroll-area/src/Marquee.tsx`
- `native/packages/native-scroll-area/src/ScrollArea.tokens.ts`
- `native/packages/native-scroll-area/src/ScrollArea.tsx`
- `native/packages/native-scroll-area/src/ScrollAreaArrow.tsx`
- `native/packages/native-scroll-area/package.json`
