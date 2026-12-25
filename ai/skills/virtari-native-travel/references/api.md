# @virtari-packages/native-travel API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `useTravel` (export) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `Travel` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `TravelBox` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `TravelGround` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `TravelOptions` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `TravelShape` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `DROP_BAR` (export) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `DROP_TRACK` (export) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `GlassDrop` (export) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `TravelDrop` (export) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `dropRoom` (export) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `DropGrowth` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `GlassDropProps` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `TravelDropProps` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `useAxisGate` (export) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.
- `AxisGateOptions` (type) from `@virtari-packages/native-travel`; source: `native/packages/native-travel/src/index.ts`.

## Source type declarations

Source: `native/packages/native-travel/src/TravelDrop.tsx`

```tsx
export interface DropGrowth { x: number; y: number; points?: number }
```

Source: `native/packages/native-travel/src/TravelDrop.tsx`

```tsx
export function dropRoom(height: number, growth: DropGrowth = DROP_TRACK);
```

Source: `native/packages/native-travel/src/TravelDrop.tsx`

```tsx
export interface GlassDropProps {
  /** 0 at rest, 1 lifted. */
  lift: SharedValue<number>;
  /** Corner radius of the shape at rest. */
  radius: number;
  /** Size of the shape at rest. */
  width: number;
  height: number;
  growth: DropGrowth;
  /** Share the drop lengthens by with its own speed, as a slider's thumb does. */
  stretch?: SharedValue<number>;
  vertical?: boolean;
  /** How large the glass shows what lies under it. Below 1 a whole track fits into it, with the page around. */
  zoom?: number;
}
```

Source: `native/packages/native-travel/src/TravelDrop.tsx`

```tsx
export function GlassDrop(props: GlassDropProps);
```

Source: `native/packages/native-travel/src/TravelDrop.tsx`

```tsx
export interface TravelDropProps {
  /** What `useTravel` returned. */
  travel: Travel;
  /** Corner radius of the selection at rest. */
  radius: number;
  /** Default `DROP_TRACK`. */
  growth?: DropGrowth;
}
```

Source: `native/packages/native-travel/src/TravelDrop.tsx`

```tsx
export function TravelDrop({ travel, radius, growth = DROP_TRACK }: TravelDropProps);
```

Source: `native/packages/native-travel/src/useAxisGate.ts`

```tsx
export interface AxisGateOptions {
  /** Drags up and down. Default false: sideways. */
  vertical?: boolean;
  /** Points a finger may wander before it is asked which way it went. Default 8: a tap often wavers 4 to 6. */
  slop?: number;
}
```

Source: `native/packages/native-travel/src/useAxisGate.ts`

```tsx
export function useAxisGate({ vertical = false, slop = 8 }: AxisGateOptions = {});
```

Source: `native/packages/native-travel/src/useTravel.ts`

```tsx
export interface TravelBox { x: number; y: number; w: number; h: number }
```

Source: `native/packages/native-travel/src/useTravel.ts`

```tsx
export type TravelGround = "fill" | "between" | "page";
```

Source: `native/packages/native-travel/src/useTravel.ts`

```tsx
export interface TravelOptions {
  /** The selected value, or null when nothing is. */
  value: string | null;
  onSelect: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  /** Pick the indicator up and drag it. Default true. */
  draggable?: boolean;
  /** Where the indicator rests on an item, for an underline or an inset pill. Must be a worklet-free pure function. */
  boxOf?: (item: TravelBox) => TravelBox;
  /** Points it grows while held. Default 4. */
  lift?: number;
  /** Points it can be pulled past the ends. Default 12. */
  give?: number;
  /**
   * The track sits in a scroll view that scrolls along it. On web the track then leaves panning to the browser,
   * and the selected item must carry `touchAction: "pan-y"` (or `"pan-x"` when vertical) itself to be draggable.
   */
  scrolls?: boolean;
  /** In a mode with a lens the selection becomes it while it is up, and an item held for a moment draws it over. False for a line. Default true. */
  lens?: boolean;
  /** The resting fill needs a label color of its own, such as white on the primary color. Then ask `ground` for each label. Default false. */
  solid?: boolean;
  /** Points from its item at which a selection on its way has landed. Default 6 % of the item's length. */
  near?: number;
  /** Milliseconds a selection sent off by a press stays up at the least. Default 0. */
  hang?: number;
}
```

Source: `native/packages/native-travel/src/useTravel.ts`

```tsx
export interface TravelShape {
  /** Centre, from the physical left and the top of the track. */
  x: SharedValue<number>;
  y: SharedValue<number>;
  w: SharedValue<number>;
  h: SharedValue<number>;
  /** Share it lengthens by along its way, and how far it leans back. */
  flex: SharedValue<number>;
  lean: SharedValue<number>;
  shown: SharedValue<boolean>;
  vertical: boolean;
}
```

Source: `native/packages/native-travel/src/useTravel.ts`

```tsx
export interface Travel {
  /** Give every item this as `onLayout`. Items must be direct children of the track. */
  onItemLayout: (value: string, disabled?: boolean) => (event: LayoutChangeEvent) => void;
  /** Give every item this as `onPress`. Browsers also report a press when a drag that began on the item ends, and this drops it. */
  onItemPress: (value: string) => () => void;
  /** Call when an item unmounts. */
  removeItem: (value: string) => void;
  /** Wrap the track in `<GestureDetector gesture={travel.gesture} touchAction={vertical ? "pan-x" : "pan-y"}>`. */
  gesture: ReturnType<typeof usePanGesture>;
  /**
   * For an `Animated.View` inside a `StyleSheet.absoluteFill` parent with `direction: "ltr"`,
   * because item boxes are measured from the physical left.
   */
  indicatorStyle: ViewStyle;
  /** Value under the selection while dragging, otherwise the selected one. For labels that change with it. */
  active: SharedValue<string | null>;
  dragging: SharedValue<boolean>;
  /**
   * 0 at rest, toward 1 while the selection is held, dragged or on its way after a press, and back to 0 as it lands.
   * It overshoots a little, and stays 0 with reduced motion and where the selection takes no lens.
   */
  lift: SharedValue<number>;
  /** The item whose label reads as the selected one in place of `value`: the one under a dragged or lifted selection. Null at rest. */
  hot: string | null;
  /** The selection is a lens now: a label under it lies on clear glass. */
  raised: boolean;
  /**
   * What an item's label lies on now, with `solid`: the resting `fill`, the bare `page`, or `between` while the fill is partly under it
   * or fading. Only on `fill` is the color made for the fill readable. Elsewhere use one that reads on the page and on the fill.
   */
  ground: (value: string) => TravelGround;
  /** The mode has a lens and this selection takes it. `indicatorStyle` then fades as `lift` rises. */
  lensed: boolean;
  shape: TravelShape;
}
```

Source: `native/packages/native-travel/src/useTravel.ts`

```tsx
export function useTravel({ value, onSelect, orientation = "horizontal", draggable = true, boxOf = identity, lift: grow = 4, give = 12, scrolls = false, lens = true, solid = false, near, hang = 0 }: TravelOptions): Travel;
```

## Source files

- `native/packages/native-travel/src/index.ts`
- `native/packages/native-travel/src/TravelDrop.tsx`
- `native/packages/native-travel/src/useAxisGate.ts`
- `native/packages/native-travel/src/useTravel.ts`
- `native/packages/native-travel/package.json`
