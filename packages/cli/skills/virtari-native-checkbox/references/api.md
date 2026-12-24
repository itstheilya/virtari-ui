# @virtari-packages/native-checkbox API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Checkbox` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxCard` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxField` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxGroup` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `PillCheckbox` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `PillCheckboxItem` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxCardLayout` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxCardProps` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxFieldProps` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxGroupProps` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxProps` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckboxSize` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `CheckedState` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `PillCheckboxItemProps` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `PillCheckboxProps` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `PillCheckboxSize` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoiceCard` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoiceChip` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoiceGroupFrame` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoiceRow` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `Tinted` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `choiceWords` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoiceCardContent` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoiceCardLayout` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoiceGroupFrameProps` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoicePressableProps` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `MARK_BORDER` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `MARK_PRESS_SCALE` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `MARK_SIZES` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `choicePaint` (export) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.
- `ChoiceSize` (type) from `@virtari-packages/native-checkbox`; source: `native/packages/native-checkbox/src/index.ts`.

## Source type declarations

Source: `native/packages/native-checkbox/src/Checkbox.tokens.ts`

```tsx
export type ChoiceSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-checkbox/src/Checkbox.tokens.ts`

```tsx
export interface ChoicePaint { rest: string; edge: string; solid: string; solidActive: string; ink: string; wash: string; text: string }
```

Source: `native/packages/native-checkbox/src/Checkbox.tokens.ts`

```tsx
export function choicePaint({ color }: Theme, error: boolean): ChoicePaint;
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export type CheckboxSize = ChoiceSize;
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export type CheckedState = boolean | "indeterminate";
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export interface CheckboxProps extends ChoicePressableProps {
  checked?: CheckedState;
  defaultChecked?: CheckedState;
  /** An indeterminate box becomes checked. */
  onCheckedChange?: (checked: boolean) => void;
  /** The box is 14, 18 or 22 points. The hit area is always finger sized. */
  size?: CheckboxSize;
  /** Danger colors. Comes from the group or field unless set. */
  error?: boolean;
  readOnly?: boolean;
  required?: boolean;
}
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export function Checkbox(props: CheckboxProps);
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export interface CheckboxFieldProps extends CheckboxProps {
  label: ReactNode;
  description?: ReactNode;
}
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export function CheckboxField({ label, description, ...props }: CheckboxFieldProps);
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export type CheckboxCardLayout = ChoiceCardLayout;
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export interface CheckboxCardProps extends CheckboxProps, ChoiceCardContent {
  label: ReactNode;
}
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export function CheckboxCard({ label, description, trailing, badge, icon, layout, ...props }: CheckboxCardProps);
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export type CheckboxGroupProps = Omit<ChoiceGroupFrameProps, "role">;
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export function CheckboxGroup({ disabled = false, error, ...props }: CheckboxGroupProps);
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export type PillCheckboxSize = ChoiceSize;
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export interface PillCheckboxProps extends Omit<ViewProps, "role" | "ref"> {
  size?: PillCheckboxSize;
  error?: boolean;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export function PillCheckbox({ size = "md", error, disabled, orientation = "horizontal", style, ref, ...props }: PillCheckboxProps);
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export interface PillCheckboxItemProps extends Omit<CheckboxProps, "size"> {
  children?: ReactNode;
}
```

Source: `native/packages/native-checkbox/src/Checkbox.tsx`

```tsx
export function PillCheckboxItem({ children, ...props }: PillCheckboxItemProps);
```

Source: `native/packages/native-checkbox/src/CheckMark.tsx`

```tsx
export function CheckMark({ state, size, error, pressed }: { state: boolean | "indeterminate"; size: ChoiceSize; error: boolean; pressed: boolean });
```

Source: `native/packages/native-checkbox/src/context.ts`

```tsx
export interface CheckboxGroupContextValue {
  disabled?: boolean;
  error?: boolean;
  /** Pill size, from `PillCheckbox`. */
  size?: "sm" | "md" | "lg";
}
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export function Tinted({ color, size, weight, icon, children }: { color: string; size: TextSize; weight?: FontWeight; icon?: number; children: ReactNode });
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export type ChoicePressableProps = Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "asChild" | "style"> & { style?: StyleProp<ViewStyle> };
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export interface ChoiceRowProps extends ChoicePressableProps {
  label: ReactNode;
  description?: ReactNode;
  size: ChoiceSize;
  error: boolean;
  mark: (pressed: boolean) => ReactNode;
}
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export function ChoiceRow({ label, description, size, error, mark, disabled, style, ...props }: ChoiceRowProps);
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export type ChoiceCardLayout = "row" | "icon-grid";
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export interface ChoiceCardContent {
  label?: ReactNode;
  description?: ReactNode;
  /** Beside the label, for a price or other detail. Row layout only. */
  trailing?: ReactNode;
  /** Short note under the text, such as "Recommended". */
  badge?: ReactNode;
  /** Shown in a tile above the text. Switches the layout to `icon-grid`. */
  icon?: ReactNode;
  layout?: ChoiceCardLayout;
}
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export interface ChoiceCardProps extends ChoicePressableProps, ChoiceCardContent {
  selected: boolean;
  error: boolean;
  size: ChoiceSize;
  mark: (pressed: boolean) => ReactNode;
  children?: ReactNode;
}
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export function ChoiceCard({ label, description, trailing, badge, icon, layout, selected, error, size, mark, children, disabled, style, ...props }: ChoiceCardProps);
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export interface ChoiceChipProps extends ChoicePressableProps {
  state: boolean | "indeterminate";
  size: ChoiceSize;
  error: boolean;
  children?: ReactNode;
}
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export function ChoiceChip({ state, size, error, disabled, style, children, ...props }: ChoiceChipProps);
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export function Glyph({ mixed, size, color }: { mixed: boolean; size: number; color: string });
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export interface ChoiceGroupFrameProps extends Omit<ViewProps, "role" | "ref"> {
  label?: ReactNode;
  description?: ReactNode;
  /** Shown with an icon under the choices, announced, and marks every choice as invalid. */
  error?: ReactNode;
  required?: boolean;
  /** Spoken after the label in place of the asterisk. */
  requiredLabel?: string;
  disabled?: boolean;
  orientation?: "vertical" | "horizontal";
  role?: "group" | "radiogroup";
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export function ChoiceGroupFrame({ label, description, error, required = false, requiredLabel = "required", disabled = false, orientation = "vertical", role = "group", accessibilityLabel, style, children, ref, ...props }: ChoiceGroupFrameProps);
```

Source: `native/packages/native-checkbox/src/parts.tsx`

```tsx
export function choiceWords(content: Pick<ChoiceCardContent, "label" | "description" | "trailing" | "badge">);
```

## Source files

- `native/packages/native-checkbox/src/Checkbox.tokens.ts`
- `native/packages/native-checkbox/src/Checkbox.tsx`
- `native/packages/native-checkbox/src/CheckMark.tsx`
- `native/packages/native-checkbox/src/context.ts`
- `native/packages/native-checkbox/src/index.ts`
- `native/packages/native-checkbox/src/parts.tsx`
- `native/packages/native-checkbox/package.json`
