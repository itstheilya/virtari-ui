# @virtari-packages/native-wave API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Wave` (export) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.
- `WaveProps` (type) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.
- `WaveRef` (type) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.
- `useWave` (export) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.
- `useThemeWave` (export) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.
- `PlayWave` (type) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.
- `ThemeWaveOptions` (type) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.
- `WaveFrom` (type) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.
- `WaveOptions` (type) from `@virtari-packages/native-wave`; source: `native/packages/native-wave/src/index.ts`.

## Source type declarations

Source: `native/packages/native-wave/src/bend.ts`

```tsx
export function bend(): SkRuntimeEffect | null;
```

Source: `native/packages/native-wave/src/context.ts`

```tsx
export type Origin = RefObject<ViewRef | null> | { x: number; y: number };
```

Source: `native/packages/native-wave/src/context.ts`

```tsx
export interface Run {
  /** Changes the content. */
  update?: () => void;
  origin?: Origin | null;
  /** 0 top, 1 bottom, 2 left, 3 right, 4 a ring. */
  side: number;
  lean?: boolean;
  mirror: boolean;
  /** One for each theme that the update can turn to. */
  dark: ShaderPaletteInput;
  light: ShaderPaletteInput;
  /** Read after the update, so it is the theme that has come. */
  theme: () => Theme;
}
```

Source: `native/packages/native-wave/src/context.ts`

```tsx
export type Stage = (run: Run) => Promise<void>;
```

Source: `native/packages/native-wave/src/motion.ts`

```tsx
export interface Course {
  /** 0 top, 1 bottom, 2 left, 3 right, 4 a front that leaves one place. */
  side: number;
  x: number;
  y: number;
  lean: boolean;
  /** One box, not the app. */
  box: boolean;
}
```

Source: `native/packages/native-wave/src/motion.ts`

```tsx
export function isOver(course: Course, passed: number, width: number, height: number, corner: number): boolean;
```

Source: `native/packages/native-wave/src/motion.ts`

```tsx
export function ringParams(course: Course, passed: number, width: number, height: number, corner: number, mirror: boolean);
```

Source: `native/packages/native-wave/src/motion.ts`

```tsx
export function bandParams(course: Course, passed: number, width: number, height: number, mirror: boolean);
```

Source: `native/packages/native-wave/src/motion.ts`

```tsx
export function bendUniforms(course: Course, passed: number, width: number, height: number, corner: number);
```

Source: `native/packages/native-wave/src/types.ts`

```tsx
export interface WaveRef { play: Stage }
```

Source: `native/packages/native-wave/src/types.ts`

```tsx
export interface WaveProps {
  /** The whole app, `VirtariProvider` included, or one box, such as a card. */
  children?: ReactNode;
  /** The corners of the box, so that the wave ends where it does, such as `theme.radius.card`. */
  radius?: number;
  /** The app fills the screen by itself. A box takes the size of its content. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<WaveRef>;
}
```

Source: `native/packages/native-wave/src/useWave.ts`

```tsx
export type WaveFrom = "origin" | "top" | "bottom" | "start" | "end";
```

Source: `native/packages/native-wave/src/useWave.ts`

```tsx
export interface WaveOptions {
  /**
   * Changes the content, which then shows behind the wave. Without it the wave
   * only passes, as for a confirmation.
   */
  update?: () => void;
  /** `origin`, a ring that leaves one place, or a side, from which a broad band crosses. Default `origin`. */
  from?: WaveFrom;
  /** What was pressed: a ref to a view, or a point in the window. The ring leaves from it, and a band is centered on it. Default the middle. */
  origin?: Origin | null;
  /**
   * A palette of the shaders, or one to four theme colors. Default `brand`, the
   * colors of the theme. When the
   * update changes the theme, give one for each theme that it can turn to.
   */
  palette?: ShaderPaletteInput | { dark: ShaderPaletteInput; light: ShaderPaletteInput };
  /** Before a band crosses, the old content leans towards `origin` for a moment. Default true for the app, false for a box. */
  lean?: boolean;
}
```

Source: `native/packages/native-wave/src/useWave.ts`

```tsx
export type PlayWave = (options?: WaveOptions) => Promise<void>;
```

Source: `native/packages/native-wave/src/useWave.ts`

```tsx
export function useWave(target?: RefObject<WaveRef | null>): PlayWave;
```

Source: `native/packages/native-wave/src/useWave.ts`

```tsx
export interface ThemeWaveOptions {
  /** Where the band begins, or `origin` for a ring that leaves the switch. Default `top`. */
  from?: WaveFrom;
  /** Colors on the way to dark and on the way to light. Default `dusk` and `tide`. */
  dark?: ShaderPaletteInput;
  light?: ShaderPaletteInput;
}
```

Source: `native/packages/native-wave/src/useWave.ts`

```tsx
export function useThemeWave({ from = "top", dark = "dusk", light = "tide" }: ThemeWaveOptions = {});
```

Source: `native/packages/native-wave/src/Wave.tsx`

```tsx
export function Wave({ children, radius = 0, style, ref }: WaveProps);
```

Source: `native/packages/native-wave/src/Wave.web.tsx`

```tsx
export function Wave({ children, style, ref }: WaveProps);
```

## Source files

- `native/packages/native-wave/src/bend.ts`
- `native/packages/native-wave/src/context.ts`
- `native/packages/native-wave/src/index.ts`
- `native/packages/native-wave/src/motion.ts`
- `native/packages/native-wave/src/types.ts`
- `native/packages/native-wave/src/useWave.ts`
- `native/packages/native-wave/src/Wave.tsx`
- `native/packages/native-wave/src/Wave.web.tsx`
- `native/packages/native-wave/package.json`
