# @virtari-packages/native-radio-group API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `PillRadio` (export) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `PillRadioItem` (export) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioCard` (export) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioField` (export) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioGroup` (export) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioGroupItem` (export) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `PillRadioItemProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `PillRadioProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `PillRadioSize` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioCardLayout` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioCardProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioFieldProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioGroupItemProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioGroupProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioValueProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `SegmentedRadio` (export) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `SegmentedRadioItem` (export) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `SegmentedRadioItemProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `SegmentedRadioProps` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `SegmentedRadioSize` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.
- `RadioSize` (type) from `@virtari-packages/native-radio-group`; source: `native/packages/native-radio-group/src/index.ts`.

## Source type declarations

Source: `native/packages/native-radio-group/src/context.ts`

```tsx
export type RadioSize = ChoiceSize;
```

Source: `native/packages/native-radio-group/src/context.ts`

```tsx
export interface RadioGroupContextValue {
  value: string | null;
  select: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
  error?: boolean;
  size?: RadioSize;
}
```

Source: `native/packages/native-radio-group/src/context.ts`

```tsx
export function useRadioGroupContext(part: string): RadioGroupContextValue;
```

Source: `native/packages/native-radio-group/src/context.ts`

```tsx
export interface SegmentedContextValue {
  travel: Travel;
  /** The segment under the finger while dragging, otherwise the selected one. */
  over: string | null;
  vertical: boolean;
  /** The track is drawn as glass. */
  glass: boolean;
}
```

Source: `native/packages/native-radio-group/src/RadioGroup.tokens.ts`

```tsx
export function segmentedPaint(theme: Theme, glass = false);
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export interface RadioValueProps {
  /** Empty or null means nothing is chosen yet. */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  readOnly?: boolean;
}
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function useRadioValue({ value, defaultValue = null, onValueChange, disabled, readOnly, error, size }: RadioValueProps & { error?: boolean; size?: RadioSize });
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function useGroupName(label?: string);
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export interface RadioGroupProps extends Omit<ChoiceGroupFrameProps, "role">, RadioValueProps {
  /** For every radio inside. */
  size?: RadioSize;
}
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function RadioGroup({ value, defaultValue, onValueChange, disabled, readOnly, size = "md", error, label, accessibilityLabel, ...props }: RadioGroupProps);
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export interface RadioGroupItemProps extends ChoicePressableProps {
  value: string;
  size?: RadioSize;
  error?: boolean;
}
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function useRadio(part: string, { value, size, error, disabled, onPress, accessibilityLabel, accessibilityHint, style: _style, ...props }: RadioGroupItemProps, words?: { name?: string; hint?: string });
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function RadioGroupItem(props: RadioGroupItemProps);
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export interface RadioFieldProps extends RadioGroupItemProps {
  label: ReactNode;
  description?: ReactNode;
}
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function RadioField({ label, description, ...props }: RadioFieldProps);
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export type RadioCardLayout = ChoiceCardLayout;
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export interface RadioCardProps extends RadioGroupItemProps, ChoiceCardContent {
  /** Replaces the built-in text. Then give `accessibilityLabel` too. */
  children?: ReactNode;
}
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function RadioCard({ label, description, trailing, badge, icon, layout, children, ...props }: RadioCardProps);
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export type PillRadioSize = RadioSize;
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export interface PillRadioProps extends Omit<ViewProps, "role" | "ref">, RadioValueProps {
  size?: PillRadioSize;
  error?: boolean;
  orientation?: "horizontal" | "vertical";
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function PillRadio({ value, defaultValue, onValueChange, disabled, readOnly, size = "md", error, orientation = "horizontal", accessibilityLabel, style, ref, ...props }: PillRadioProps);
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export interface PillRadioItemProps extends Omit<RadioGroupItemProps, "size"> {
  children?: ReactNode;
}
```

Source: `native/packages/native-radio-group/src/RadioGroup.tsx`

```tsx
export function PillRadioItem({ children, ...props }: PillRadioItemProps);
```

Source: `native/packages/native-radio-group/src/RadioMark.tsx`

```tsx
export function RadioMark({ checked, size, error, pressed }: { checked: boolean; size: ChoiceSize; error: boolean; pressed: boolean });
```

Source: `native/packages/native-radio-group/src/SegmentedRadio.tsx`

```tsx
export type SegmentedRadioSize = RadioSize;
```

Source: `native/packages/native-radio-group/src/SegmentedRadio.tsx`

```tsx
export interface SegmentedRadioProps extends Omit<ViewProps, "role" | "ref">, RadioValueProps {
  size?: SegmentedRadioSize;
  error?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Pick the tile up and drag it to another segment. Default true. */
  draggable?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-radio-group/src/SegmentedRadio.tsx`

```tsx
export function SegmentedRadio({ value, defaultValue, onValueChange, disabled, readOnly, size = "md", error, orientation = "horizontal", draggable = true, accessibilityLabel, style, children, ref, ...props }: SegmentedRadioProps);
```

Source: `native/packages/native-radio-group/src/SegmentedRadio.tsx`

```tsx
export interface SegmentedRadioItemProps extends Omit<RadioGroupItemProps, "size" | "error"> {
  children?: ReactNode;
}
```

Source: `native/packages/native-radio-group/src/SegmentedRadio.tsx`

```tsx
export function SegmentedRadioItem({ children, onLayout, ...props }: SegmentedRadioItemProps);
```

## Source files

- `native/packages/native-radio-group/src/context.ts`
- `native/packages/native-radio-group/src/index.ts`
- `native/packages/native-radio-group/src/RadioGroup.tokens.ts`
- `native/packages/native-radio-group/src/RadioGroup.tsx`
- `native/packages/native-radio-group/src/RadioMark.tsx`
- `native/packages/native-radio-group/src/SegmentedRadio.tsx`
- `native/packages/native-radio-group/package.json`
