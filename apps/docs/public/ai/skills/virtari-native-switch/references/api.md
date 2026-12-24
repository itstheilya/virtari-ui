# @virtari-packages/native-switch API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Switch` (export) from `@virtari-packages/native-switch`; source: `native/packages/native-switch/src/index.ts`.
- `SwitchProps` (type) from `@virtari-packages/native-switch`; source: `native/packages/native-switch/src/index.ts`.
- `SwitchSize` (type) from `@virtari-packages/native-switch`; source: `native/packages/native-switch/src/index.ts`.

## Source type declarations

Source: `native/packages/native-switch/src/Switch.tokens.ts`

```tsx
export type SwitchSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-switch/src/Switch.tsx`

```tsx
export interface SwitchProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "asChild" | "style"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: SwitchSize;
  /** The knob can be dragged. Default true. */
  dragEnabled?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  required?: boolean;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-switch/src/Switch.tsx`

```tsx
export function Switch({
  checked: given, defaultChecked = false, onCheckedChange, size = "md", dragEnabled = true, invalid, readOnly, required, disabled,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, onPress, onPressIn, onPressOut, style, ...props
}: SwitchProps);
```

## Source files

- `native/packages/native-switch/src/index.ts`
- `native/packages/native-switch/src/Switch.tokens.ts`
- `native/packages/native-switch/src/Switch.tsx`
- `native/packages/native-switch/package.json`
