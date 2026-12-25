# @virtari-packages/native-color-ring API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `ColorRing` (export) from `@virtari-packages/native-color-ring`; source: `native/packages/native-color-ring/src/index.ts`.
- `ColorRingProps` (type) from `@virtari-packages/native-color-ring`; source: `native/packages/native-color-ring/src/index.ts`.
- `ColorRingSize` (type) from `@virtari-packages/native-color-ring`; source: `native/packages/native-color-ring/src/index.ts`.
- `hueColor` (export) from `@virtari-packages/native-color-ring`; source: `native/packages/native-color-ring/src/index.ts`.

## Source type declarations

Source: `native/packages/native-color-ring/src/color.ts`

```tsx
export function oklchHex(l: number, wanted: number, hue: number): string;
```

Source: `native/packages/native-color-ring/src/color.ts`

```tsx
export function hueColor(hue: number): string;
```

Source: `native/packages/native-color-ring/src/ColorRing.tsx`

```tsx
export type ColorRingSize = "sm" | "md" | "lg" | "full";
```

Source: `native/packages/native-color-ring/src/ColorRing.tsx`

```tsx
export interface ColorRingProps extends Omit<ViewProps, "role" | "ref" | "children" | "style"> {
  /** The hue in whole degrees, 0 to 359. */
  value?: number;
  defaultValue?: number;
  /** Runs for every whole degree while it is turned. */
  onValueChange?: (hue: number) => void;
  /** Runs once a hue is chosen: on release, on a key, at a screen reader's step. Save here. */
  onValueCommit?: (hue: number) => void;
  /** Follows the exact hue the bead shows, on the UI thread. Read it in an animated style. */
  turn?: SharedValue<number>;
  /** Runs when the bead has come to rest. */
  onTurnEnd?: (hue: number) => void;
  /** 192, 256 or 340 points wide, or as wide as its parent. It never grows wider than its parent. */
  size?: ColorRingSize;
  /** Names the ring, and is written under the degree. Without it pass `accessibilityLabel`, or use a Field. */
  label?: ReactNode;
  /** Hues worth stopping at. Each is a dot on the ring, and a bead let go near one rests on it. */
  marks?: readonly number[];
  /** Writes the degree, in the middle and for screen readers. */
  formatValue?: (hue: number) => string;
  /** Takes the place of the degree and the label. A function gets the hue as it turns. */
  children?: ReactNode | ((hue: number) => ReactNode);
  disabled?: boolean;
  readOnly?: boolean;
  /** How far one swipe up or down turns it for a screen reader. Default 10. */
  accessibilityStep?: number;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-color-ring/src/ColorRing.tsx`

```tsx
export function ColorRing({
  value, defaultValue = 0, onValueChange, onValueCommit, turn, onTurnEnd, size = "md", label, marks, formatValue = degrees, children,
  disabled: ownDisabled, readOnly: ownReadOnly, accessibilityStep = 10, accessibilityLabel, accessibilityLabelledBy, accessibilityHint, style, ref, ...props
}: ColorRingProps);
```

Source: `native/packages/native-color-ring/src/drawing.ts`

```tsx
export function dropPath(size: number): string;
```

Source: `native/packages/native-color-ring/src/turn.ts`

```tsx
export interface TurnState {
  /** Where the bead is going, where it is, and the drop that trails it. Counted on past 360. */
  aim: number;
  lead: number;
  late: number;
  leadSpeed: number;
  lateSpeed: number;
  held: boolean;
  coming: boolean;
}
```

Source: `native/packages/native-color-ring/src/turn.ts`

```tsx
export function stepTurn(from: TurnState, elapsed: number, still: boolean): { state: TurnState; resting: boolean };
```

Source: `native/packages/native-color-ring/src/turn.ts`

```tsx
export type Trail = { t: number; at: number }[];
```

Source: `native/packages/native-color-ring/src/turn.ts`

```tsx
export function trace(trail: Trail, at: number, now: number): Trail;
```

Source: `native/packages/native-color-ring/src/turn.ts`

```tsx
export function thrown(trail: Trail, from: number, aim: number, now: number): number;
```

## Source files

- `native/packages/native-color-ring/src/color.ts`
- `native/packages/native-color-ring/src/ColorRing.tokens.ts`
- `native/packages/native-color-ring/src/ColorRing.tsx`
- `native/packages/native-color-ring/src/drawing.ts`
- `native/packages/native-color-ring/src/index.ts`
- `native/packages/native-color-ring/src/turn.ts`
- `native/packages/native-color-ring/package.json`
