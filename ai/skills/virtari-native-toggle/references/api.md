# @virtari-packages/native-toggle API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Toggle` (export) from `@virtari-packages/native-toggle`; source: `native/packages/native-toggle/src/index.ts`.
- `ToggleProps` (type) from `@virtari-packages/native-toggle`; source: `native/packages/native-toggle/src/index.ts`.
- `ToggleSize` (type) from `@virtari-packages/native-toggle`; source: `native/packages/native-toggle/src/index.ts`.
- `ToggleVariant` (type) from `@virtari-packages/native-toggle`; source: `native/packages/native-toggle/src/index.ts`.

## Source type declarations

Source: `native/packages/native-toggle/src/Toggle.tokens.ts`

```tsx
export type ToggleVariant = "default" | "outline";
```

Source: `native/packages/native-toggle/src/Toggle.tokens.ts`

```tsx
export type ToggleSize = Exclude<ControlSize, "3xl">;
```

Source: `native/packages/native-toggle/src/Toggle.tokens.ts`

```tsx
export function togglePaint({ color }: Theme, variant: ToggleVariant, on: boolean, pressed: boolean);
```

Source: `native/packages/native-toggle/src/Toggle.tokens.ts`

```tsx
export function toggleGlass({ color }: Theme, on: boolean, pressed: boolean);
```

Source: `native/packages/native-toggle/src/Toggle.tsx`

```tsx
export interface ToggleProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "swell" | "pull" | "pulse" | "body" | "under"> {
  /** Whether it is on. */
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  variant?: ToggleVariant;
  /** `md` is 44 points on touch. */
  size?: ToggleSize;
  children?: ReactNode;
}
```

Source: `native/packages/native-toggle/src/Toggle.tsx`

```tsx
export function Toggle({ pressed, defaultPressed = false, onPressedChange, variant = "default", size = "md", onPress, disabled, style, children, ...props }: ToggleProps);
```

## Source files

- `native/packages/native-toggle/src/index.ts`
- `native/packages/native-toggle/src/Toggle.tokens.ts`
- `native/packages/native-toggle/src/Toggle.tsx`
- `native/packages/native-toggle/package.json`
