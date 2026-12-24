# @virtari-packages/native-progress API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Progress` (export) from `@virtari-packages/native-progress`; source: `native/packages/native-progress/src/index.ts`.
- `ProgressProps` (type) from `@virtari-packages/native-progress`; source: `native/packages/native-progress/src/index.ts`.
- `ProgressAnimation` (type) from `@virtari-packages/native-progress`; source: `native/packages/native-progress/src/index.ts`.
- `ProgressColor` (type) from `@virtari-packages/native-progress`; source: `native/packages/native-progress/src/index.ts`.
- `ProgressShape` (type) from `@virtari-packages/native-progress`; source: `native/packages/native-progress/src/index.ts`.
- `ProgressSize` (type) from `@virtari-packages/native-progress`; source: `native/packages/native-progress/src/index.ts`.
- `ProgressVariant` (type) from `@virtari-packages/native-progress`; source: `native/packages/native-progress/src/index.ts`.

## Source type declarations

Source: `native/packages/native-progress/src/Bar.tsx`

```tsx
export function Bar({ part, height, variant, paint }: BarProps);
```

Source: `native/packages/native-progress/src/Progress.tokens.ts`

```tsx
export type ProgressColor = Intent | "contrast";
```

Source: `native/packages/native-progress/src/Progress.tokens.ts`

```tsx
export type ProgressVariant = "solid" | "striped" | "gradient";
```

Source: `native/packages/native-progress/src/Progress.tokens.ts`

```tsx
export type ProgressSize = "xs" | "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-progress/src/Progress.tokens.ts`

```tsx
export type ProgressShape = "linear" | "circular";
```

Source: `native/packages/native-progress/src/Progress.tokens.ts`

```tsx
export type ProgressAnimation = "pulse" | "glow";
```

Source: `native/packages/native-progress/src/Progress.tokens.ts`

```tsx
export function progressPaint({ color }: Theme, name: ProgressColor | (string & {})): { fill: string; end: string; track: string };
```

Source: `native/packages/native-progress/src/Progress.tsx`

```tsx
export interface ProgressProps extends Omit<ViewProps, "ref" | "children" | "style"> {
  /** How much is done. Leave out, or pass null, while it is not known. */
  value?: number | null;
  /** The value that means done. */
  max?: number;
  /** A bar, or a ring with its number inside. */
  shape?: ProgressShape;
  /** An intent, or any color string. */
  color?: ProgressColor | (string & {});
  /** `striped` needs a bar. */
  variant?: ProgressVariant;
  /** Thickness of a bar, or the size of a ring. */
  size?: ProgressSize;
  /** Keeps a determinate bar alive while the value stands still. True means `pulse`. It stops when done. */
  animated?: boolean | ProgressAnimation;
  /** Shows the value: after a bar, or inside a ring from `md` up. */
  showLabel?: boolean;
  /** Words for the value, shown and read. Default: a rounded percentage. */
  getValueLabel?: (value: number, max: number) => string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-progress/src/Progress.tsx`

```tsx
export function Progress({
  value, max: wantedMax = 100, shape = "linear", color = "primary", variant = "solid", size = "md", animated = false,
  showLabel = false, getValueLabel = percentage, style, ref, ...props
}: ProgressProps);
```

Source: `native/packages/native-progress/src/Ring.tsx`

```tsx
export function Ring({ part, side, stroke, gradient, paint }: RingProps);
```

Source: `native/packages/native-progress/src/useLoop.ts`

```tsx
export function useLoop(active: boolean, duration: number, { swing = false, eased = swing }: { swing?: boolean; eased?: boolean } = {});
```

## Source files

- `native/packages/native-progress/src/Bar.tsx`
- `native/packages/native-progress/src/index.ts`
- `native/packages/native-progress/src/Progress.tokens.ts`
- `native/packages/native-progress/src/Progress.tsx`
- `native/packages/native-progress/src/Ring.tsx`
- `native/packages/native-progress/src/useLoop.ts`
- `native/packages/native-progress/package.json`
