# @virtari-packages/native-theme-transition API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `ThemeTransition` (export) from `@virtari-packages/native-theme-transition`; source: `native/packages/native-theme-transition/src/index.ts`.
- `useThemeTransition` (export) from `@virtari-packages/native-theme-transition`; source: `native/packages/native-theme-transition/src/index.ts`.
- `StartThemeTransition` (type) from `@virtari-packages/native-theme-transition`; source: `native/packages/native-theme-transition/src/index.ts`.
- `ThemeTransitionEffect` (type) from `@virtari-packages/native-theme-transition`; source: `native/packages/native-theme-transition/src/index.ts`.
- `ThemeTransitionOptions` (type) from `@virtari-packages/native-theme-transition`; source: `native/packages/native-theme-transition/src/index.ts`.
- `ThemeTransitionProps` (type) from `@virtari-packages/native-theme-transition`; source: `native/packages/native-theme-transition/src/index.ts`.
- `ThemeTransitionSide` (type) from `@virtari-packages/native-theme-transition`; source: `native/packages/native-theme-transition/src/index.ts`.

## Source type declarations

Source: `native/packages/native-theme-transition/src/context.ts`

```tsx
export interface Resolved extends Omit<ThemeTransitionOptions, "from" | "effect" | "crest"> {
  effect: NonNullable<ThemeTransitionOptions["effect"]>;
  side: Side;
  crest: string | false;
}
```

Source: `native/packages/native-theme-transition/src/context.ts`

```tsx
export function useThemeTransition(defaults: ThemeTransitionOptions = {}): StartThemeTransition;
```

Source: `native/packages/native-theme-transition/src/geometry.ts`

```tsx
export type Side = "top" | "bottom" | "left" | "right";
```

Source: `native/packages/native-theme-transition/src/geometry.ts`

```tsx
export type MovingEffect = "wave" | "drip" | "ripple" | "circle" | "blinds" | "water" | "droplet";
```

Source: `native/packages/native-theme-transition/src/geometry.ts`

```tsx
export interface Scene {
  effect: MovingEffect;
  side: Side;
  width: number;
  height: number;
  /** Where ripple and circle begin. */
  x: number;
  y: number;
}
```

Source: `native/packages/native-theme-transition/src/geometry.ts`

```tsx
export function dripRuns(length: number): [start: number, width: number, reach: number][];
```

Source: `native/packages/native-theme-transition/src/geometry.ts`

```tsx
export function outline(scene: Scene, runs: readonly (readonly [number, number, number])[], progress: number, behind: number);
```

Source: `native/packages/native-theme-transition/src/ThemeTransition.tsx`

```tsx
export function ThemeTransition({ children, style }: ThemeTransitionProps);
```

Source: `native/packages/native-theme-transition/src/ThemeTransition.web.tsx`

```tsx
export function ThemeTransition({ children }: ThemeTransitionProps);
```

Source: `native/packages/native-theme-transition/src/types.ts`

```tsx
export type ThemeTransitionEffect = "wave" | "drip" | "ripple" | "circle" | "blinds" | "water" | "droplet" | "fade" | "none";
```

Source: `native/packages/native-theme-transition/src/types.ts`

```tsx
export type ThemeTransitionSide = "top" | "bottom" | "start" | "end";
```

Source: `native/packages/native-theme-transition/src/types.ts`

```tsx
export interface ThemeTransitionOptions {
  /**
   * `wave` and `drip` cross the screen from one side, `blinds` opens slats from one
   * side, `ripple` and `circle` grow from `origin`. `water` and `droplet` are a
   * shader: the old theme is seen through moving water, which bends it. Default `wave`.
   */
  effect?: ThemeTransitionEffect;
  /** Where `wave`, `drip` and `blinds` begin. Default `top`. */
  from?: ThemeTransitionSide;
  /** Where `ripple` and `circle` begin: a view, or a point in the window. Default the middle of the screen. */
  origin?: RefObject<ViewRef | null> | { x: number; y: number };
  /** In milliseconds. Each effect has its own default. */
  duration?: number;
  /** Color of the ribbon ahead of `wave`, `drip` and `ripple`. Default the primary color. `false` leaves it out. */
  crest?: string | false;
}
```

Source: `native/packages/native-theme-transition/src/types.ts`

```tsx
export type StartThemeTransition = (update: () => void, options?: ThemeTransitionOptions) => Promise<void>;
```

Source: `native/packages/native-theme-transition/src/types.ts`

```tsx
export interface ThemeTransitionProps {
  /** The whole app, `VirtariProvider` included. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}
```

## Source files

- `native/packages/native-theme-transition/src/context.ts`
- `native/packages/native-theme-transition/src/geometry.ts`
- `native/packages/native-theme-transition/src/index.ts`
- `native/packages/native-theme-transition/src/refraction.ts`
- `native/packages/native-theme-transition/src/ThemeTransition.tsx`
- `native/packages/native-theme-transition/src/ThemeTransition.web.tsx`
- `native/packages/native-theme-transition/src/types.ts`
- `native/packages/native-theme-transition/package.json`
