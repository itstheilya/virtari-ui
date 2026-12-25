# @virtari-packages/native-segmented-control API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `SegmentedControl` (export) from `@virtari-packages/native-segmented-control`; source: `native/packages/native-segmented-control/src/index.ts`.
- `SegmentedControlItem` (export) from `@virtari-packages/native-segmented-control`; source: `native/packages/native-segmented-control/src/index.ts`.
- `SegmentedControlProps` (type) from `@virtari-packages/native-segmented-control`; source: `native/packages/native-segmented-control/src/index.ts`.
- `SegmentedControlItemProps` (type) from `@virtari-packages/native-segmented-control`; source: `native/packages/native-segmented-control/src/index.ts`.
- `SegmentedControlSize` (type) from `@virtari-packages/native-segmented-control`; source: `native/packages/native-segmented-control/src/index.ts`.

## Source type declarations

Source: `native/packages/native-segmented-control/src/SegmentedControl.tokens.ts`

```tsx
export type SegmentedControlSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-segmented-control/src/SegmentedControl.tsx`

```tsx
export interface SegmentedControlProps extends Omit<ViewProps, "ref" | "role">, Pick<FieldControlProps, "disabled" | "readOnly"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The whole control is `md`, 44 points, on touch. */
  size?: SegmentedControlSize;
  /** Fills the row, with equal segments, up to 640 points unless `style` sets a width. */
  fullWidth?: boolean;
  orientation?: "horizontal" | "vertical";
  dir?: Direction;
  /** The selection can be picked up and dragged to another segment. Default true. */
  draggable?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-segmented-control/src/SegmentedControl.tsx`

```tsx
export function SegmentedControl({
  value, defaultValue, onValueChange, size = "md", fullWidth = false, orientation = "horizontal", dir, draggable = true,
  disabled, readOnly, accessibilityLabel, accessibilityLabelledBy, accessibilityHint, style, children, ref, ...props
}: SegmentedControlProps);
```

Source: `native/packages/native-segmented-control/src/SegmentedControl.tsx`

```tsx
export interface SegmentedControlItemProps extends TabsTriggerProps {
  /** Shown before the label, in the label's color and size. */
  icon?: ReactNode;
}
```

Source: `native/packages/native-segmented-control/src/SegmentedControl.tsx`

```tsx
export function SegmentedControlItem({ icon, children, ...props }: SegmentedControlItemProps);
```

## Source files

- `native/packages/native-segmented-control/src/index.ts`
- `native/packages/native-segmented-control/src/SegmentedControl.tokens.ts`
- `native/packages/native-segmented-control/src/SegmentedControl.tsx`
- `native/packages/native-segmented-control/package.json`
