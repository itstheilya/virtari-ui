# @virtari-packages/native-theme-switch API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `THEME_LEAD` (export) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.
- `ThemeSwitch` (export) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.
- `ThemeSwitchProps` (type) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.
- `ThemeSwitchLook` (type) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.
- `ThemeSwitchSize` (type) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.

## Source type declarations

Source: `native/packages/native-theme-switch/src/looks.tsx`

```tsx
export interface Scene { dark: boolean; reduced: boolean; width: number; height: number; ink: string }
```

Source: `native/packages/native-theme-switch/src/looks.tsx`

```tsx
export function bitten(cx: number, cy: number, r: number, bx: number, by: number, bite: number): string;
```

Source: `native/packages/native-theme-switch/src/ThemeSwitch.tokens.ts`

```tsx
export type ThemeSwitchLook = "sky" | "pill" | "dial" | "morph" | "eclipse" | "horizon" | "bulb" | "coin";
```

Source: `native/packages/native-theme-switch/src/ThemeSwitch.tokens.ts`

```tsx
export type ThemeSwitchSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-theme-switch/src/ThemeSwitch.tokens.ts`

```tsx
export function switchBox(theme: Theme, look: ThemeSwitchLook, size: ThemeSwitchSize);
```

Source: `native/packages/native-theme-switch/src/ThemeSwitch.tsx`

```tsx
export interface ThemeSwitchProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "asChild" | "style"> {
  /** Dark is on. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Set the theme here. */
  onCheckedChange?: (dark: boolean) => void;
  /** `sky`, `pill` and `dial` are tracks. The others are icon buttons. Default `morph`. */
  look?: ThemeSwitchLook;
  size?: ThemeSwitchSize;
  /**
   * What `useThemeTransition` of `native-theme-transition` or `useThemeWave` of `native-wave` returns. The switch
   * turns at once, and `THEME_LEAD` later the change runs inside it, from this switch.
   */
  transition?: (update: () => void, options: { origin: RefObject<ViewRef | null> }) => unknown;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-theme-switch/src/ThemeSwitch.tsx`

```tsx
export function ThemeSwitch({
  checked: given, defaultChecked = false, onCheckedChange, look = "morph", size = "md", transition, disabled,
  accessibilityLabel = "Dark mode", onPress, style, ref, ...props
}: ThemeSwitchProps);
```

## Source files

- `native/packages/native-theme-switch/src/index.ts`
- `native/packages/native-theme-switch/src/looks.tsx`
- `native/packages/native-theme-switch/src/ThemeSwitch.tokens.ts`
- `native/packages/native-theme-switch/src/ThemeSwitch.tsx`
- `native/packages/native-theme-switch/package.json`
