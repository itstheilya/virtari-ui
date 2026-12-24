# @virtari-packages/native-slider API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Slider` (export) from `@virtari-packages/native-slider`; source: `native/packages/native-slider/src/index.ts`.
- `SliderProps` (type) from `@virtari-packages/native-slider`; source: `native/packages/native-slider/src/index.ts`.

## Source type declarations

Source: `native/packages/native-slider/src/Slider.tsx`

```tsx
export interface SliderProps extends Omit<ViewProps, "role" | "ref" | "children" | "style"> {
  /** One number for each thumb: `[40]`, or `[20, 80]` for a range. */
  value?: number[];
  /** Default `[min]`. */
  defaultValue?: number[];
  /** Runs for every step while dragging. */
  onValueChange?: (value: number[]) => void;
  /** Runs once, when the thumb is let go. Save here. */
  onValueCommit?: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Steps kept between two thumbs. Default 1. */
  minStepsBetweenThumbs?: number;
  orientation?: "horizontal" | "vertical";
  /** Swaps the two ends. */
  inverted?: boolean;
  dir?: Direction;
  disabled?: boolean;
  readOnly?: boolean;
  /** Dots on the track: `true` for every step, or a list of values, with or without a label. */
  marks?: boolean | ReadonlyArray<number | { value: number; label?: ReactNode }>;
  /** Shows the value beside a held or keyboard-focused thumb. A function formats it. */
  showValue?: boolean | ((value: number) => ReactNode);
  /** The value in words, with its unit: "40 percent". Spoken, and shown by `showValue`. */
  getValueText?: (value: number, index: number) => string;
  /** Names each thumb of a range. Give words in the app's language. */
  thumbLabels?: readonly string[];
  /** How far one swipe up or down moves it for a screen reader. Default `step`. */
  accessibilityStep?: number;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-slider/src/Slider.tsx`

```tsx
export function Slider({
  value, defaultValue, onValueChange, onValueCommit, min = 0, max = 100, step = 1, minStepsBetweenThumbs = 1, orientation = "horizontal", inverted = false,
  dir, disabled: ownDisabled, readOnly: ownReadOnly, marks = false, showValue = false, getValueText, thumbLabels = ["Minimum", "Maximum"], accessibilityStep = step,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, style, ref, ...props
}: SliderProps);
```

Source: `native/packages/native-slider/src/SliderMarks.tsx`

```tsx
export interface MarkItem { value: number; label?: ReactNode }
```

Source: `native/packages/native-slider/src/SliderMarks.tsx`

```tsx
export function SliderMark({ vertical, at, across, size, color }: { vertical: boolean; at: number; across: number; size: number; color: string });
```

Source: `native/packages/native-slider/src/SliderMarks.tsx`

```tsx
export function SliderMarkLabel({ vertical, at, length, onDepth, children }: { vertical: boolean; at: number; length: number; onDepth: (size: number) => void; children: ReactNode });
```

Source: `native/packages/native-slider/src/SliderThumb.tsx`

```tsx
export interface SliderThumbProps {
  index: number;
  places: SharedValue<number[]>;
  held: SharedValue<number>;
  span: SharedValue<number>;
  vertical: boolean;
  area: number;
  size: number;
  bubble: ReactNode;
  value: number;
  bounds: [number, number];
  text: string;
  label?: string;
  labelledBy?: string | string[];
  hint?: string;
  disabled: boolean;
  readOnly: boolean;
  /** Left arrow raises the value. */
  reversed: boolean;
  /** Up arrow lowers the value of a vertical slider. */
  inverted: boolean;
  step: number;
  readerStep: number;
  ends: [number, number];
  moveTo: (index: number, value: number) => void;
}
```

Source: `native/packages/native-slider/src/SliderThumb.tsx`

```tsx
export function SliderThumb({ index, places, held, span, vertical, area, size, bubble, value, bounds, text, label, labelledBy, hint, disabled, readOnly, reversed, inverted, step, readerStep, ends, moveTo }: SliderThumbProps);
```

Source: `native/packages/native-slider/src/values.ts`

```tsx
export interface Scale { min: number; max: number; step: number; minGap: number }
```

Source: `native/packages/native-slider/src/values.ts`

```tsx
export function snap(value: number, { min, max, step }: Scale): number;
```

Source: `native/packages/native-slider/src/values.ts`

```tsx
export function room(values: readonly number[], index: number, { min, max, minGap }: Scale): [number, number];
```

Source: `native/packages/native-slider/src/values.ts`

```tsx
export function nearest(fractions: readonly number[], at: number): number;
```

## Source files

- `native/packages/native-slider/src/index.ts`
- `native/packages/native-slider/src/Slider.tokens.ts`
- `native/packages/native-slider/src/Slider.tsx`
- `native/packages/native-slider/src/SliderMarks.tsx`
- `native/packages/native-slider/src/SliderThumb.tsx`
- `native/packages/native-slider/src/values.ts`
- `native/packages/native-slider/package.json`
