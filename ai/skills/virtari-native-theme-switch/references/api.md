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

- `ThemeSwitch` (export) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.
- `ThemeSwitchProps` (type) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.
- `ThemeSwitchLook` (type) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.
- `ThemeSwitchSize` (type) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.
- `ThemeSwitchWords` (type) from `@virtari-packages/native-theme-switch`; source: `native/packages/native-theme-switch/src/index.ts`.

## Source type declarations

Source: `native/packages/native-theme-switch/src/Liquid.tsx`

```tsx
export function Liquid({ words, children }: { words: ThemeSwitchWords; children: ReactNode });
```

Source: `native/packages/native-theme-switch/src/looks.tsx`

```tsx
export interface Scene { dark: boolean; reduced: boolean; width: number; height: number; ink: string }
```

Source: `native/packages/native-theme-switch/src/looks.tsx`

```tsx
export function useTurn(spring: Spring);
```

Source: `native/packages/native-theme-switch/src/looks.tsx`

```tsx
export function bitten(cx: number, cy: number, r: number, bx: number, by: number, bite: number): string;
```

Source: `native/packages/native-theme-switch/src/ThemeSwitch.tokens.ts`

```tsx
export type ThemeSwitchLook = "sky" | "pill" | "dial" | "morph" | "eclipse" | "horizon" | "bulb" | "coin" | "liquid";
```

Source: `native/packages/native-theme-switch/src/ThemeSwitch.tokens.ts`

```tsx
export interface ThemeSwitchWords { light: string; dark: string }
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
  /** `sky`, `pill`, `dial` and `liquid` are tracks. The others are icon buttons. Default `morph`. */
  look?: ThemeSwitchLook;
  /** The words on the track of the `liquid` look. Default `Light` and `Dark`. */
  words?: Partial<ThemeSwitchWords>;
  size?: ThemeSwitchSize;
  /** What `useThemeTransition` of `native-theme-transition` returns. The change then runs inside it, from this switch. */
  transition?: (update: () => void, options: { origin: RefObject<ViewRef | null> }) => unknown;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-theme-switch/src/ThemeSwitch.tsx`

```tsx
export function ThemeSwitch({
  checked: given, defaultChecked = false, onCheckedChange, look = "morph", words, size = "md", transition, disabled,
  accessibilityLabel = "Dark mode", onPress, style, ref, ...props
}: ThemeSwitchProps);
```

## Source files

- `native/packages/native-theme-switch/src/index.ts`
- `native/packages/native-theme-switch/src/Liquid.tsx`
- `native/packages/native-theme-switch/src/looks.tsx`
- `native/packages/native-theme-switch/src/ThemeSwitch.tokens.ts`
- `native/packages/native-theme-switch/src/ThemeSwitch.tsx`
- `native/packages/native-theme-switch/package.json`
