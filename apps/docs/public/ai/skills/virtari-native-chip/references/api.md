# @virtari-packages/native-chip API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Chip` (export) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipIcon` (export) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipLabel` (export) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipRemove` (export) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipIconProps` (type) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipLabelProps` (type) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipProps` (type) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipRemoveProps` (type) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipAppearance` (type) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipSize` (type) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.
- `ChipVariant` (type) from `@virtari-packages/native-chip`; source: `native/packages/native-chip/src/index.ts`.

## Source type declarations

Source: `native/packages/native-chip/src/Chip.tokens.ts`

```tsx
export type ChipVariant = "default" | "primary" | "success" | "warning" | "danger" | "info";
```

Source: `native/packages/native-chip/src/Chip.tokens.ts`

```tsx
export type ChipSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-chip/src/Chip.tokens.ts`

```tsx
export type ChipAppearance = "soft" | "solid" | "outline";
```

Source: `native/packages/native-chip/src/Chip.tokens.ts`

```tsx
export interface ChipPaint { background: string; border: string; ink: string; icon: string }
```

Source: `native/packages/native-chip/src/Chip.tokens.ts`

```tsx
export function chipPaint({ color, palette, isDark }: Theme, variant: ChipVariant, appearance: ChipAppearance, pressed: boolean, disabled: boolean): ChipPaint;
```

Source: `native/packages/native-chip/src/Chip.tsx`

```tsx
export interface ChipProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild"> {
  /** What it means. */
  variant?: ChipVariant;
  size?: ChipSize;
  /** How loud it is. */
  appearance?: ChipAppearance;
  /** Makes the whole chip a button. On by itself when there is an `onPress`. */
  interactive?: boolean;
  /** Dims the chip and blocks it, its remove button included. */
  disabled?: boolean;
  /** Plays the chip in or out, for lists that add and remove chips. Unmount it in `onMotionEnd`. */
  motion?: "enter" | "exit";
  onMotionEnd?: (motion: "enter" | "exit") => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-chip/src/Chip.tsx`

```tsx
export function Chip({
  variant = "default", size = "md", appearance = "soft", onPress, onLongPress, interactive = !!(onPress || onLongPress), disabled: isDisabled,
  motion, onMotionEnd, style, children, ref, ...props
}: ChipProps);
```

Source: `native/packages/native-chip/src/Chip.tsx`

```tsx
export interface ChipIconProps extends ViewProps {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-chip/src/Chip.tsx`

```tsx
export function ChipIcon({ style, children, ref, ...props }: ChipIconProps);
```

Source: `native/packages/native-chip/src/Chip.tsx`

```tsx
export interface ChipLabelProps extends ViewProps {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-chip/src/Chip.tsx`

```tsx
export function ChipLabel({ style, children, ref, ...props }: ChipLabelProps);
```

Source: `native/packages/native-chip/src/Chip.tsx`

```tsx
export interface ChipRemoveProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "asChild" | "onPress"> {
  onPress?: (event?: GestureResponderEvent) => void;
  style?: StyleProp<ViewStyle>;
  /** Replaces the cross. */
  children?: ReactNode;
}
```

Source: `native/packages/native-chip/src/Chip.tsx`

```tsx
export function ChipRemove({ onPress, disabled: ownDisabled, accessibilityLabel, style, children, ...props }: ChipRemoveProps);
```

Source: `native/packages/native-chip/src/context.ts`

```tsx
export interface ChipContextValue {
  size: ChipSize;
  paint: ChipPaint;
  disabled: boolean;
  /** The whole chip is a button, so the remove button inside it is reached through the chip. */
  interactive: boolean;
  words: string;
  setRemove: (action: { label: string; run: () => void } | null) => void;
}
```

Source: `native/packages/native-chip/src/context.ts`

```tsx
export function useChip(part: string): ChipContextValue;
```

## Source files

- `native/packages/native-chip/src/Chip.tokens.ts`
- `native/packages/native-chip/src/Chip.tsx`
- `native/packages/native-chip/src/context.ts`
- `native/packages/native-chip/src/index.ts`
- `native/packages/native-chip/package.json`
