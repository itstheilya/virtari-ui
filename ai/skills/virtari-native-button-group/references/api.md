# @virtari-packages/native-button-group API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `ButtonGroup` (export) from `@virtari-packages/native-button-group`; source: `native/packages/native-button-group/src/index.ts`.
- `ButtonGroupProps` (type) from `@virtari-packages/native-button-group`; source: `native/packages/native-button-group/src/index.ts`.

## Source type declarations

Source: `native/packages/native-button-group/src/ButtonGroup.tsx`

```tsx
export interface ButtonGroupProps extends Omit<ViewProps, "role" | "ref" | "style"> {
  /** These four are defaults for the buttons inside. A button's own props win. */
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Joins the buttons into one bar that presses as one body. The buttons must be its direct children. A row that does not fit becomes a column. */
  attached?: boolean;
  /** Buttons share the full width equally, and stack when their labels would not fit side by side. */
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-button-group/src/ButtonGroup.tsx`

```tsx
export function ButtonGroup({ color, variant, size, disabled, orientation = "horizontal", attached = false, fullWidth = false, style, children, onLayout, ref, ...props }: ButtonGroupProps);
```

## Source files

- `native/packages/native-button-group/src/ButtonGroup.tokens.ts`
- `native/packages/native-button-group/src/ButtonGroup.tsx`
- `native/packages/native-button-group/src/index.ts`
- `native/packages/native-button-group/package.json`
