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
- `canvasPlan` (export) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `CanvasPlan` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.
- `ShaderPaletteInput` (type) from `@virtari-packages/native-shaders`; source: `native/packages/native-shaders/src/index.ts`.

## Source type declarations

Source: `native/packages/native-shaders/src/Shader.tokens.ts`

```tsx
export type ShaderPaletteInput = ShaderPaletteName | readonly string[];
```

Source: `native/packages/native-shaders/src/Shader.tokens.ts`

```tsx
export function readPalette(theme: Theme, palette: ShaderPaletteInput, fill: boolean, ground?: string): { palette: ShaderPalette; dark: boolean };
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
  /** The numbers of this shader. Pass a worklet to change them on every frame without a render. */
  params?: ShaderParams<P> | (() => ShaderParams<P>);
  /** Melts an edge into the surface behind. */
  fade?: Fade;
  /** Follow the finger or pointer, in shaders that support it. Needs content inside: a `fill` shader takes no touches. */
  interactive?: boolean;
  /** Lie behind the other children of a parent, such as a Card, instead of wrapping content. Put it first. */
  fill?: boolean;
  /** Holds the animation at this second. For pictures and tests. */
  time?: number;
  /** Stops the movement. Set it while the shader is scrolled out of view or covered, which it cannot find out itself. */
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
  interactive = false, fill = false, time, paused = false, ground, style, children, ref, ...rest
}: ShaderProps<P>);
```

## Source files

- `native/packages/native-shaders/src/index.ts`
- `native/packages/native-shaders/src/Shader.tokens.ts`
- `native/packages/native-shaders/src/Shader.tsx`
- `native/packages/native-shaders/package.json`
