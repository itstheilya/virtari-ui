# @virtari-packages/native-shaders API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Shader` (export) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderProps` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderLayer` (export) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderLayerProps` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `useShaderTouch` (export) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderTouch` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderTouchEvent` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderTouchFeed` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderTouchHandlers` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `canvasPlan` (export) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `readPalette` (export) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `CanvasPlan` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderColors` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderPaletteInput` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.

## Source type declarations

Source: `native/packages/native-shaders/src/compile.ts`

```tsx
export function compile(shader: ShaderDefinition): SkRuntimeEffect | null;
```

Source: `native/packages/native-shaders/src/compile.ts`

```tsx
export type Four = [number, number, number, number];
```

Source: `native/packages/native-shaders/src/compile.ts`

```tsx
export interface Spec { key: string; default: number; min: number; max: number }
```

Source: `native/packages/native-shaders/src/compile.ts`

```tsx
export function clampParams(specs: readonly Spec[], values: Partial<Record<string, number>>): Four;
```

Source: `native/packages/native-shaders/src/compile.ts`

```tsx
export function sheetOf(columns: number, rows: number, texels: Uint16Array): SkImage | null;
```

Source: `native/packages/native-shaders/src/Layer.tsx`

```tsx
export interface ShaderLayerProps<P extends string = string> {
  shader: ShaderDefinition<P>;
  /** From `readPalette`. */
  colors: ShaderColors;
  /** Of the box it lies over, in points. */
  width: number;
  height: number;
  /** A worklet that returns the numbers of the shader from shared values. */
  params: () => Partial<Record<P, number>>;
  /** Turned over, as in a right-to-left page. */
  mirror?: boolean;
}
```

Source: `native/packages/native-shaders/src/Layer.tsx`

```tsx
export function ShaderLayer<P extends string = string>({ shader, colors, width, height, params, mirror = false }: ShaderLayerProps<P>);
```

Source: `native/packages/native-shaders/src/Shader.tokens.ts`

```tsx
export type ShaderPaletteInput = ShaderPaletteName | readonly string[];
```

Source: `native/packages/native-shaders/src/Shader.tokens.ts`

```tsx
export interface ShaderColors { palette: ShaderPalette; dark: boolean }
```

Source: `native/packages/native-shaders/src/Shader.tokens.ts`

```tsx
export function readPalette(theme: Theme, palette: ShaderPaletteInput, fill: boolean, ground?: string): ShaderColors;
```

Source: `native/packages/native-shaders/src/Shader.tokens.ts`

```tsx
export function labToColor(color: Lab, ground: Lab, strength: number): string;
```

Source: `native/packages/native-shaders/src/Shader.tokens.ts`

```tsx
export interface CanvasPlan {
  /** Canvas size in screen pixels. */
  width: number;
  height: number;
  /** Canvas pixels per point, which the shader reads as `u_density`. */
  density: number;
}
```

Source: `native/packages/native-shaders/src/Shader.tokens.ts`

```tsx
export function canvasPlan(width: number, height: number, shader: Pick<ShaderDefinition, "kind" | "resolution">, { pixelRatio, phone = true, quality = 1 }: { pixelRatio: number; phone?: boolean; quality?: number }): CanvasPlan;
```

Source: `native/packages/native-shaders/src/Shader.tsx`

```tsx
export interface ShaderProps<P extends string = string> extends Omit<ViewProps, "children"> {
  /** The image to draw, such as `mesh`. Import only the ones you use. */
  shader: ShaderDefinition<P>;
  /** A named palette, which follows the theme, or one to four theme colors from faint to strong. */
  palette?: ShaderPaletteInput;
  /** How strong it stands out from the surface. Keep `quiet` under body text. */
  strength?: ShaderStrength | number;
  /**
   * `auto` moves slowly. `hover` moves only under a mouse or trackpad pointer, so it is still on touch.
   * `still` draws one frame. Reduced motion always draws one frame.
   */
  motion?: "auto" | "hover" | "still";
  /** 1 is the intended pace. */
  speed?: number;
  /** Size of the pattern. 1 is the intended size. */
  scale?: number;
  /** Turn of the pattern in degrees. */
  angle?: number;
  /** Another arrangement of the same shader. */
  seed?: number;
  /** Fine film grain, 0 to 1. Each shader has its own default. */
  grain?: number;
  /**
   * The numbers of this shader. Pass a worklet to drive them from shared values without a render:
   * it runs again whenever one of them changes, also in a still image.
   */
  params?: ShaderParams<P> | (() => ShaderParams<P>);
  /** Melts an edge into the surface behind. */
  fade?: Fade;
  /**
   * React to the finger, the pointer and scrolling, in shaders that list them in `input`.
   * On by default for those. Reduced motion turns it off.
   */
  interactive?: boolean;
  /**
   * Where the touches come from, made with `useShaderTouch`. Needed with `fill`, which takes no touches itself:
   * put `touch.handlers` on the parent, or feed it from a gesture. Without it a wrapping shader reads its own touches.
   */
  touch?: ShaderTouch;
  /**
   * The vertical offset of the scroll view around it, for shaders that read the scroll.
   * Without it the shader measures its own place, which can lag while a list is dragged.
   */
  scroll?: SharedValue<number>;
  /** Lie behind the other children of a parent, such as a Card, instead of wrapping content. Put it first. */
  fill?: boolean;
  /** Holds the animation at this second. For pictures and tests. */
  time?: number;
  /** Stops it. It stops by itself outside the window; set this while it is covered, such as on a screen under another one. */
  paused?: boolean;
  /** The theme color of the surface behind, when that is neither the canvas nor, with `fill`, a panel. */
  ground?: string;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-shaders/src/Shader.tsx`

```tsx
export function Shader<P extends string = string>({
  shader, palette = "brand", strength = "soft", motion = "auto", speed = 1, scale = 1, angle = 0, seed = 0, grain, params, fade = "none",
  interactive = true, touch, scroll, fill = false, time, paused = false, ground, style, children, ref, ...rest
}: ShaderProps<P>);
```

Source: `native/packages/native-shaders/src/touch.ts`

```tsx
export type ShaderTouchEvent = [kind: 0 | 1 | 2 | 3, x: number, y: number];
```

Source: `native/packages/native-shaders/src/touch.ts`

```tsx
export interface ShaderTouchFeed { count: number; list: ShaderTouchEvent[] }
```

Source: `native/packages/native-shaders/src/touch.ts`

```tsx
export interface ShaderTouchHandlers {
  onTouchStart?: (event: GestureResponderEvent) => void;
  onTouchMove?: (event: GestureResponderEvent) => void;
  onTouchEnd?: (event: GestureResponderEvent) => void;
  onTouchCancel?: (event: GestureResponderEvent) => void;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void;
  onPointerUp: (event: PointerEvent) => void;
  onPointerCancel?: (event: PointerEvent) => void;
  onPointerLeave: (event: PointerEvent) => void;
}
```

Source: `native/packages/native-shaders/src/touch.ts`

```tsx
export interface ShaderTouch {
  /**
   * Spread these on the view whose touches the shader follows, usually the parent of a `fill` shader.
   * They only listen as the touch passes, so presses and scrolling inside work as before.
   */
  handlers: ShaderTouchHandlers;
  /** For a gesture of the app. A finger went down at this place in the window, such as `absoluteX` and `absoluteY`. Runs on either thread. */
  press: (x: number, y: number) => void;
  /** The finger or pointer is at this place in the window. */
  move: (x: number, y: number) => void;
  /** The finger lifted, or the gesture was taken over. Pass false for a mouse that is still over the box. */
  release: (gone?: boolean) => void;
  /** What the shader reads. */
  feed: SharedValue<ShaderTouchFeed>;
}
```

Source: `native/packages/native-shaders/src/touch.ts`

```tsx
export function useShaderTouch(): ShaderTouch;
```

## Source files

- `native/packages/native-shaders/src/compile.ts`
- `native/packages/native-shaders/src/index.ts`
- `native/packages/native-shaders/src/Layer.tsx`
- `native/packages/native-shaders/src/Shader.tokens.ts`
- `native/packages/native-shaders/src/Shader.tsx`
- `native/packages/native-shaders/src/touch.ts`
- `native/packages/native-shaders/package.json`
