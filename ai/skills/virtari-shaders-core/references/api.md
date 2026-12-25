# @virtari-packages/shaders-core API snapshot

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
  }
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `Lab` (type) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/types.ts`.
- `ShaderParam` (type) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/types.ts`.
- `ShaderDefinition` (type) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/types.ts`.
- `ShaderPalette` (type) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/types.ts`.
- `SHADER_STRENGTH` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/settings.ts`.
- `ShaderStrength` (type) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/settings.ts`.
- `SHADER_LIMITS` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/settings.ts`.
- `strengthOf` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/settings.ts`.
- `paramsOf` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/settings.ts`.
- `densityFor` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/settings.ts`.
- `createPalette` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `hueOf` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `paletteFrom` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `rgbToLab` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `SHADER_PALETTES` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `ShaderPaletteName` (type) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `ENLARGE` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `VERTEX` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `toGlsl` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `toSksl` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `grainTile` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/index.ts`.
- `mesh` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `liquid` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `silk` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `aurora` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `film` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `smoke` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `gel` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `fluted` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `dots` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `contour` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `wake` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.
- `halo` (export) from `@virtari-packages/shaders-core`; source: `packages/shaders-core/src/shaders/index.ts`.

## Source type declarations

Source: `packages/shaders-core/src/compose.ts`

```tsx
export function toGlsl(shader: ShaderDefinition): string;
```

Source: `packages/shaders-core/src/compose.ts`

```tsx
export function toSksl(shader: ShaderDefinition): string;
```

Source: `packages/shaders-core/src/glsl.ts`

```tsx
export function collect(names: readonly string[] = []): string;
```

Source: `packages/shaders-core/src/grain.ts`

```tsx
export function grainTile(size = 128): Uint8ClampedArray;
```

Source: `packages/shaders-core/src/palettes.ts`

```tsx
export type ShaderPaletteName = keyof typeof RECIPES;
```

Source: `packages/shaders-core/src/palettes.ts`

```tsx
export function rgbToLab(r: number, g: number, b: number): Lab;
```

Source: `packages/shaders-core/src/palettes.ts`

```tsx
export function createPalette(name: ShaderPaletteName, { ground, brandHue, accentHue, dark }: { ground: Lab; brandHue: number; accentHue: number; dark: boolean }): ShaderPalette;
```

Source: `packages/shaders-core/src/palettes.ts`

```tsx
export function paletteFrom(colors: readonly Lab[], ground: Lab): ShaderPalette;
```

Source: `packages/shaders-core/src/settings.ts`

```tsx
export type ShaderStrength = keyof typeof SHADER_STRENGTH;
```

Source: `packages/shaders-core/src/settings.ts`

```tsx
export function strengthOf(value: ShaderStrength | number, palette?: ShaderPalette): number;
```

Source: `packages/shaders-core/src/settings.ts`

```tsx
export function paramsOf(shader: ShaderDefinition, values: Partial<Record<string, number>> = {}): [number, number, number, number];
```

Source: `packages/shaders-core/src/settings.ts`

```tsx
export function densityFor(width: number, height: number, wanted: number, budget: number): number;
```

Source: `packages/shaders-core/src/types.ts`

```tsx
export type Lab = readonly [l: number, a: number, b: number];
```

Source: `packages/shaders-core/src/types.ts`

```tsx
export interface ShaderParam {
  default: number;
  min: number;
  max: number;
}
```

Source: `packages/shaders-core/src/types.ts`

```tsx
export interface ShaderDefinition<Params extends string = string> {
  name: string;
  /**
   * `field`: smooth color. Drawn small and enlarged, so it stays cheap at any size.
   * `detail`: lines, dots and edges. Drawn at the pixel density of the screen.
   */
  kind: "field" | "detail";
  /** For a field: pixels drawn per CSS pixel. The creases of the image decide it. */
  resolution?: number;
  /** Shared functions the source calls, from `glsl.ts`. */
  uses?: readonly string[];
  /**
   * Portable shader source. Defines `vec4 shade(vec2 uv, vec2 p, vec2 px, float t)`
   * and returns OKLab color with alpha. See docs/shaders.md for the contract.
   */
  source: string;
  params: Record<Params, ShaderParam>;
  /** Seconds into the animation of the best still frame. */
  still: number;
  /** Default film grain, 0 to 1. */
  grain?: number;
  /** True when the source reads `u_pointer`. */
  pointer?: boolean;
}
```

Source: `packages/shaders-core/src/types.ts`

```tsx
export interface ShaderPalette {
  /** The surface the shader sits on. Weak strength moves every color towards it. */
  ground: Lab;
  /** Four colors that walk away from the ground: tint first, strongest last. */
  colors: readonly [Lab, Lab, Lab, Lab];
}
```

## Source files

- `packages/shaders-core/src/compose.ts`
- `packages/shaders-core/src/glsl.ts`
- `packages/shaders-core/src/grain.ts`
- `packages/shaders-core/src/index.ts`
- `packages/shaders-core/src/palettes.ts`
- `packages/shaders-core/src/settings.ts`
- `packages/shaders-core/src/shaders/aurora.ts`
- `packages/shaders-core/src/shaders/contour.ts`
- `packages/shaders-core/src/shaders/dots.ts`
- `packages/shaders-core/src/shaders/film.ts`
- `packages/shaders-core/src/shaders/fluted.ts`
- `packages/shaders-core/src/shaders/gel.ts`
- `packages/shaders-core/src/shaders/halo.ts`
- `packages/shaders-core/src/shaders/index.ts`
- `packages/shaders-core/src/shaders/liquid.ts`
- `packages/shaders-core/src/shaders/mesh.ts`
- `packages/shaders-core/src/shaders/silk.ts`
- `packages/shaders-core/src/shaders/smoke.ts`
- `packages/shaders-core/src/shaders/wake.ts`
- `packages/shaders-core/src/types.ts`
- `packages/shaders-core/package.json`
