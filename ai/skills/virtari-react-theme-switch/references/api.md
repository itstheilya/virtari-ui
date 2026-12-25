# @virtari-packages/react-theme-switch API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": {
    "import": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "require": {
      "types": "./dist/index.d.cts",
      "default": "./dist/index.cjs"
    }
  },
  "./styles": "./dist/ThemeSwitch.css"
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `ThemeSwitch` (export) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeSwitchLook` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeSwitchProps` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeSwitchSize` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeSwitchWords` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `THEME_LEAD` (export) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `startThemeTransition` (export) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeTransitionEffect` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeTransitionOptions` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeTransitionPlayer` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeTransitionSide` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `themeScript` (export) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `useTheme` (export) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemeOptions` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `ThemePreference` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.
- `VirtariTheme` (type) from `@virtari-packages/react-theme-switch`; source: `packages/react-theme-switch/src/index.ts`.

## Source type declarations

Source: `packages/react-theme-switch/src/geometry.ts`

```tsx
export type Side = "top" | "bottom" | "left" | "right";
```

Source: `packages/react-theme-switch/src/geometry.ts`

```tsx
export interface Sweep {
  /** Fixed outlines, larger than the page. Only `translate` moves them. */
  crest: string;
  page: string;
  from: Point;
  to: Point;
}
```

Source: `packages/react-theme-switch/src/geometry.ts`

```tsx
export function sweep(kind: "wave" | "drip", side: Side, width: number, height: number, ribbon: number): Sweep;
```

Source: `packages/react-theme-switch/src/geometry.ts`

```tsx
export function ripple(x: number, y: number, width: number, height: number, ribbon: number);
```

Source: `packages/react-theme-switch/src/geometry.ts`

```tsx
export function circle(x: number, y: number, width: number, height: number);
```

Source: `packages/react-theme-switch/src/geometry.ts`

```tsx
export function blinds(side: Side, width: number, height: number);
```

Source: `packages/react-theme-switch/src/liquid.tsx`

```tsx
export function Liquid({ id, light, dark, children }: { id: string; light: ReactNode; dark: ReactNode; children: ReactNode });
```

Source: `packages/react-theme-switch/src/looks.tsx`

```tsx
export type ThemeSwitchLook = "sky" | "pill" | "dial" | "morph" | "eclipse" | "horizon" | "bulb" | "coin" | "liquid";
```

Source: `packages/react-theme-switch/src/looks.tsx`

```tsx
export interface ThemeSwitchWords { light: ReactNode; dark: ReactNode }
```

Source: `packages/react-theme-switch/src/refraction.ts`

```tsx
export function canRefract(): boolean;
```

Source: `packages/react-theme-switch/src/refraction.ts`

```tsx
export function addLens(): HTMLElement;
```

Source: `packages/react-theme-switch/src/refraction.ts`

```tsx
export interface Refraction {
  svg: SVGSVGElement;
  /** Rules for the layer. */
  css: string;
  lens: PropertyIndexedKeyframes;
  /** Outline of the new theme, which stays in the middle of the layer. */
  clip: string[];
  /** Called on every frame with the progress, 0 to 1. It moves the ripples. */
  frame: (progress: number) => void;
}
```

Source: `packages/react-theme-switch/src/refraction.ts`

```tsx
export function water(side: Side, width: number, height: number): Refraction;
```

Source: `packages/react-theme-switch/src/refraction.ts`

```tsx
export function droplet(x: number, y: number, width: number, height: number): Refraction;
```

Source: `packages/react-theme-switch/src/ThemeSwitch.tsx`

```tsx
export type ThemeSwitchSize = "xs" | "sm" | "md" | "lg" | "xl";
```

Source: `packages/react-theme-switch/src/ThemeSwitch.tsx`

```tsx
export interface ThemeSwitchProps extends Omit<ComponentPropsWithoutRef<"button">, "children" | "role" | "type"> {
  /** Dark is on. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Set the theme here. It runs inside the page transition, a moment after the switch has turned. */
  onCheckedChange?: (dark: boolean) => void;
  /** `sky`, `pill`, `dial` and `liquid` are tracks. The others are icon buttons. Default `morph`. */
  look?: ThemeSwitchLook;
  /** The words on the track of the `liquid` look. Default `Light` and `Dark`. */
  words?: Partial<ThemeSwitchWords>;
  size?: ThemeSwitchSize;
  /** How the page changes, once the switch itself has turned. Default `ripple`, from the switch. `themeWave()` of `react-wave` fits here too. */
  effect?: ThemeTransitionEffect | ThemeTransitionPlayer;
  /** The other settings of the page transition. */
  transition?: Omit<ThemeTransitionOptions, "effect" | "lead">;
  ref?: Ref<HTMLButtonElement>;
}
```

Source: `packages/react-theme-switch/src/ThemeSwitch.tsx`

```tsx
export function ThemeSwitch({
  checked: given, defaultChecked = false, onCheckedChange, look = "morph", words, size = "md", effect = "ripple", transition,
  className, onClick, onPointerEnter, onPointerDown, onFocus, ref, "aria-label": label, "aria-labelledby": labelledBy, ...props
}: ThemeSwitchProps);
```

Source: `packages/react-theme-switch/src/themeTransition.ts`

```tsx
export type ThemeTransitionEffect = "wave" | "drip" | "ripple" | "circle" | "blinds" | "water" | "droplet" | "fade" | "none";
```

Source: `packages/react-theme-switch/src/themeTransition.ts`

```tsx
export type ThemeTransitionSide = "top" | "bottom" | "start" | "end";
```

Source: `packages/react-theme-switch/src/themeTransition.ts`

```tsx
export interface ThemeTransitionPlayer {
  (update: () => void, options: Pick<ThemeTransitionOptions, "from" | "origin">): Promise<void>;
  /** Called when the switch is hovered, focused or touched, to load what the effect needs. */
  prepare?: () => void;
}
```

Source: `packages/react-theme-switch/src/themeTransition.ts`

```tsx
export interface ThemeTransitionOptions {
  /**
   * `wave` and `drip` cross the page from one side, `blinds` opens slats from one
   * side, `ripple` and `circle` grow from `origin`. `water` and `droplet` are those
   * two with the page bent by the edge, as through water: they need Chromium, and
   * are `wave` and `ripple` elsewhere. Default `wave`.
   */
  effect?: ThemeTransitionEffect | ThemeTransitionPlayer;
  /** Where `wave`, `drip` and `blinds` begin. Default `top`. */
  from?: ThemeTransitionSide;
  /** Where `ripple` and `circle` begin. Default the middle of the page. */
  origin?: Element | { x: number; y: number } | null;
  /** In milliseconds. Each effect has its own default. */
  duration?: number;
  /** Color of the ribbon ahead of `wave`, `drip` and `ripple`. Default the primary color. `false` leaves it out. */
  crest?: string | false;
  /**
   * Wait this long, in milliseconds, before the effect starts. For a control that
   * shows its new state first: set that state, then call with `THEME_LEAD`. `ThemeSwitch` does this by itself.
   */
  lead?: number;
}
```

Source: `packages/react-theme-switch/src/themeTransition.ts`

```tsx
export async function startThemeTransition(update: () => void, options: ThemeTransitionOptions = {}): Promise<void>;
```

Source: `packages/react-theme-switch/src/useTheme.ts`

```tsx
export type VirtariTheme = "light" | "dark" | "dark-oled";
```

Source: `packages/react-theme-switch/src/useTheme.ts`

```tsx
export type ThemePreference = "light" | "dark" | "system";
```

Source: `packages/react-theme-switch/src/useTheme.ts`

```tsx
export interface ThemeOptions {
  /** Key in `localStorage`. Default `vds-theme`. */
  storageKey?: string;
  /** What to use before the person has chosen. Default `system`. */
  defaultPreference?: ThemePreference;
  /** The theme that dark means. Default `dark`. */
  darkTheme?: "dark" | "dark-oled";
}
```

Source: `packages/react-theme-switch/src/useTheme.ts`

```tsx
export function useTheme({ storageKey = KEY, defaultPreference = "system", darkTheme = "dark" }: ThemeOptions = {});
```

Source: `packages/react-theme-switch/src/useTheme.ts`

```tsx
export function themeScript({ storageKey = KEY, defaultPreference = "system", darkTheme = "dark" }: ThemeOptions = {}): string;
```

## Source files

- `packages/react-theme-switch/src/geometry.ts`
- `packages/react-theme-switch/src/index.ts`
- `packages/react-theme-switch/src/liquid.tsx`
- `packages/react-theme-switch/src/looks.tsx`
- `packages/react-theme-switch/src/refraction.ts`
- `packages/react-theme-switch/src/ThemeSwitch.css`
- `packages/react-theme-switch/src/ThemeSwitch.tsx`
- `packages/react-theme-switch/src/themeTransition.ts`
- `packages/react-theme-switch/src/useTheme.ts`
- `packages/react-theme-switch/package.json`
