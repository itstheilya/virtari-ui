# @virtari-packages/react-shaders API snapshot

Version: 0.0.0. Export entry points (exact package.json map):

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
  "./styles": "./dist/Shader.css",
  "./tokens": "./dist/Shader.tokens.css"
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `Shader` (export) from `@virtari-packages/react-shaders`; source: `packages/react-shaders/src/index.ts`.
- `ShaderProps` (type) from `@virtari-packages/react-shaders`; source: `packages/react-shaders/src/index.ts`.
- `createShaderLayer` (export) from `@virtari-packages/react-shaders`; source: `packages/react-shaders/src/index.ts`.
- `ShaderLayer` (type) from `@virtari-packages/react-shaders`; source: `packages/react-shaders/src/index.ts`.
- `ShaderPaletteInput` (type) from `@virtari-packages/react-shaders`; source: `packages/react-shaders/src/index.ts`.

## Source type declarations

Source: `packages/react-shaders/src/color.ts`

```tsx
export type ShaderPaletteInput = ShaderPaletteName | readonly string[];
```

Source: `packages/react-shaders/src/color.ts`

```tsx
export function readPalette(host: HTMLElement, palette: ShaderPaletteInput): { palette: ShaderPalette; dark: boolean };
```

Source: `packages/react-shaders/src/gl.ts`

```tsx
export interface Frame {
  shader: ShaderDefinition;
  palette: ShaderPalette;
  /** Box in CSS pixels. */
  width: number;
  height: number;
  /** Canvas pixels per CSS pixel. */
  density: number;
  time: number;
  scale: number;
  angle: number;
  seed: number;
  mirror: boolean;
  dark: boolean;
  strength: number;
  /** Place from 0 to 1, then how strong it is. */
  pointer: readonly [number, number, number];
  /** The uniforms of the shader's inputs, from `inputUniforms`. */
  inputs?: Record<string, number | number[]>;
  /** The matter of a shader that has some. Without it the surface is at rest. */
  sim?: Sim | null;
  params: readonly [number, number, number, number];
}
```

Source: `packages/react-shaders/src/gl.ts`

```tsx
export interface Painter {
  /** `wait` while the shader compiles in the background, `failed` when it can not be drawn. */
  paint(frame: Frame, target: CanvasRenderingContext2D): "done" | "wait" | "failed";
  /** Whether the browser can hand a shader the grid of a simulation. */
  matter: boolean;
  /** False when the browser draws on the processor. Then only stills are worth it. */
  fast: boolean;
}
```

Source: `packages/react-shaders/src/gl.ts`

```tsx
export function borrowPainter(redraw: () => void): { painter: Painter; giveBack: () => void } | null;
```

Source: `packages/react-shaders/src/layer.ts`

```tsx
export interface ShaderLayer<P extends string> {
  /** Yours to place. It is sized by `resize`. */
  canvas: HTMLCanvasElement;
  /** Whether it can be drawn, known once the shader has compiled. */
  ready: Promise<boolean>;
  resize(width: number, height: number): void;
  /** Reads the colors in the theme of `host`. Returns whether that theme is dark. */
  color(host: HTMLElement, palette: ShaderPaletteInput): boolean;
  paint(params: Partial<Record<P, number>>, options?: { mirror?: boolean; time?: number }): void;
  dispose(): void;
}
```

Source: `packages/react-shaders/src/layer.ts`

```tsx
export function createShaderLayer<P extends string>(shader: ShaderDefinition<P>): ShaderLayer<P> | null;
```

Source: `packages/react-shaders/src/Shader.tsx`

```tsx
export interface ShaderProps<P extends string = string> extends HTMLAttributes<HTMLDivElement> {
  /** The image to draw, such as `mesh` or `silk`. Import only the ones you use. */
  shader: ShaderDefinition<P>;
  /** A named palette, which follows the theme, or one to four CSS colors from faint to strong. */
  palette?: ShaderPaletteInput;
  /** How strong it stands out from the surface. Keep `quiet` under body text. */
  strength?: ShaderStrength | number;
  /**
   * `auto` moves slowly while on screen. `hover` moves only under the pointer.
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
   * The numbers of this shader. Pass a function to drive them without a render, as from the spring of a control.
   * It is called on every frame while on screen, and the image follows it also under reduced motion.
   */
  params?: ShaderParams<P> | (() => ShaderParams<P>);
  /** Melts an edge into the surface behind. */
  fade?: "none" | "top" | "bottom" | "start" | "end" | "edges";
  /**
   * React to the finger, the pointer and scrolling, in shaders that list them in `input`.
   * On by default for those. Reduced motion turns it off.
   */
  interactive?: boolean;
  /** Lie behind the other children of a positioned parent, such as a Card, instead of wrapping content. */
  fill?: boolean;
  /** Holds the animation at this second. For pictures and tests. */
  time?: number;
  ref?: Ref<HTMLDivElement>;
}
```

Source: `packages/react-shaders/src/Shader.tsx`

```tsx
export function Shader<P extends string = string>({
  shader, palette = "brand", strength = "soft", motion = "auto", speed = 1, scale = 1, angle = 0, seed = 0, grain, params, fade = "none",
  interactive = true, fill = false, time, className, children, style, ref, ...rest
}: ShaderProps<P>);
```

Source: `packages/react-shaders/src/ticker.ts`

```tsx
export function addTask(task: Task): () => void;
```

## Source files

- `packages/react-shaders/src/color.ts`
- `packages/react-shaders/src/gl.ts`
- `packages/react-shaders/src/index.ts`
- `packages/react-shaders/src/layer.ts`
- `packages/react-shaders/src/Shader.css`
- `packages/react-shaders/src/Shader.tokens.css`
- `packages/react-shaders/src/Shader.tsx`
- `packages/react-shaders/src/ticker.ts`
- `packages/react-shaders/package.json`

## Dependency re-exports

This package also forwards dependency exports. Explicit local exports take precedence over export-star names. Read [dependency names](external-exports.md) only when selecting a forwarded symbol.
