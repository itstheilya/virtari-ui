# @virtari-packages/native-shaders-core API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Lab` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/types.ts`.
- `ShaderParam` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/types.ts`.
- `ShaderInputKind` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/types.ts`.
- `Sim` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/types.ts`.
- `ShaderSim` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/types.ts`.
- `ShaderDefinition` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/types.ts`.
- `ShaderPalette` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/types.ts`.
- `SHADER_STRENGTH` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/settings.ts`.
- `ShaderStrength` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/settings.ts`.
- `SHADER_LIMITS` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/settings.ts`.
- `strengthOf` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/settings.ts`.
- `paramsOf` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/settings.ts`.
- `densityFor` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/settings.ts`.
- `createPalette` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `hueOf` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `paletteFrom` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `rgbToLab` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `SHADER_PALETTES` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `ShaderPaletteName` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `ENLARGE` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `VERTEX` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `toGlsl` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `toSksl` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `createInput` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `inputUniforms` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `moveInput` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `placeInput` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `pressInput` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `releaseInput` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `scrollInput` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `stepInput` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `ShaderInputState` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `grainTile` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/index.ts`.
- `mesh` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `liquid` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `silk` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `aurora` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `film` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `smoke` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `gel` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `fluted` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `dots` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `contour` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `wake` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `halo` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `chrome` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `caustics` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `foam` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `pins` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `filaments` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `nebula` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `dust` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `ripple` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `trail` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `cloth` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `stir` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `filings` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `relief` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `portal` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `strata` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `current` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `melt` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `pull` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `swipe` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `level` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `edge` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `reveal` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `voice` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `SURGE_TIME` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `surge` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `surgeFront` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `BURST_TIME` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `burst` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `burstFront` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `BurstFront` (type) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `fluid` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `water` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.
- `wind` (export) from `@virtari-packages/native-shaders-core`; source: `native/packages/native-shaders-core/src/shaders/index.ts`.

## Source type declarations

Source: `native/packages/native-shaders-core/src/compose.ts`

```tsx
export function toGlsl(shader: ShaderDefinition): string;
```

Source: `native/packages/native-shaders-core/src/compose.ts`

```tsx
export function toSksl(shader: ShaderDefinition): string;
```

Source: `native/packages/native-shaders-core/src/glsl.ts`

```tsx
export function collect(names: readonly string[] = []): string;
```

Source: `native/packages/native-shaders-core/src/grain.ts`

```tsx
export function grainTile(size = 128): Uint8ClampedArray;
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export interface ShaderInputState {
  /** Where the finger is, 0 to 1 in the box, and whether it is there. */
  aim: Three;
  /** The same, eased. This is `u_pointer`. */
  place: Three;
  /** Its speed on each axis, in boxes per second. It has weight: it starts, overtakes a little and settles. */
  drift: [number, number];
  /** Eased speed of the finger in boxes per second, -1 to 1 on each axis. */
  velocity: [number, number];
  /** 0 to 1 while pressed. A spring, so it passes 1 for a moment and swings after release. */
  hold: number;
  holdSpeed: number;
  pressed: boolean;
  /** Six points on a chain behind the finger, nearest first, each with its strength. */
  trail: Three[];
  /** The speed of each point. They have weight, so the chain swings out in a turn and overtakes when the finger stops. */
  swing: [number, number][];
  /** The last four presses: place, then seconds since. A negative age is an empty place. */
  taps: Three[];
  nextTap: number;
  /** How far the box has passed through the screen, 0 to 1, and the eased scroll speed, -1 to 1. */
  scroll: [number, number];
  scrollAim: number;
  scrolled: number;
}
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export function createInput(): ShaderInputState;
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export function moveInput(state: ShaderInputState, x: number, y: number): void;
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export function pressInput(state: ShaderInputState, x: number, y: number): void;
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export function releaseInput(state: ShaderInputState, gone: boolean): void;
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export function scrollInput(state: ShaderInputState, place: number, moved: number): void;
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export function placeInput(state: ShaderInputState, place: number): void;
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export function stepInput(state: ShaderInputState, seconds: number): boolean;
```

Source: `native/packages/native-shaders-core/src/input.ts`

```tsx
export function inputUniforms(state: ShaderInputState, kinds: readonly ShaderInputKind[] = []): Record<string, number | number[]>;
```

Source: `native/packages/native-shaders-core/src/matter/grid.ts`

```tsx
export interface Matter {
  /** Half the width of the finger. */
  reach: number;
  /** Water: how deep the finger goes. Fluid: how much a press pours in, per second. */
  depth: number;
  /** Water: pixels a long wave travels in a second. Not used by a fluid. */
  speed: number;
  /** Water: 0 to 1, how much faster short waves are, which splits a splash into rings. Fluid: how strongly whirls keep turning. */
  tension: number;
  /** Seconds until about a third of the movement is left. */
  fade: number;
  /** Water only: how quickly short waves are worn away. */
  thick: number;
  /** Water: how firmly the surface returns to level. Fluid: how quickly the pattern forgets. Per second. */
  level: number;
}
```

Source: `native/packages/native-shaders-core/src/matter/grid.ts`

```tsx
export interface Grid extends Sim {
  /** The size of a cell in pixels. */
  cell: number;
  /** Water: height and its speed. Fluid: speed on each axis. One more cell on each side. */
  a: Float32Array;
  b: Float32Array;
  /** Water: how much of the body stands in each cell. Fluid: the pressure. */
  c: Float32Array;
  /** Fluid: how far away what is in a cell came from. */
  dx: Float32Array;
  dy: Float32Array;
  /** Working space. */
  p: Float32Array;
  q: Float32Array;
  r: Float32Array;
  /** Where the body stood, and whether it is in. */
  last: [number, number, number];
  float: Float32Array;
  bits: Int32Array;
  /** The highest wave or the fastest stream of the last step. */
  peak: number;
}
```

Source: `native/packages/native-shaders-core/src/matter/grid.ts`

```tsx
export function createGrid(width: number, height: number, cells: number, fluid: boolean): Grid;
```

Source: `native/packages/native-shaders-core/src/matter/grid.ts`

```tsx
export function border(field: Float32Array, columns: number, rows: number, acrossTurn: number, downTurn: number): void;
```

Source: `native/packages/native-shaders-core/src/matter/grid.ts`

```tsx
export function beginStep(sim: Grid, place: readonly [number, number, number], seconds: number): number;
```

Source: `native/packages/native-shaders-core/src/matter/grid.ts`

```tsx
export function endStep(sim: Grid, moving: boolean, away: boolean): boolean;
```

Source: `native/packages/native-shaders-core/src/matter/grid.ts`

```tsx
export function put(sim: Grid, at: number, value: number): void;
```

Source: `native/packages/native-shaders-core/src/palettes.ts`

```tsx
export type ShaderPaletteName = keyof typeof RECIPES;
```

Source: `native/packages/native-shaders-core/src/palettes.ts`

```tsx
export function rgbToLab(r: number, g: number, b: number): Lab;
```

Source: `native/packages/native-shaders-core/src/palettes.ts`

```tsx
export function createPalette(name: ShaderPaletteName, { ground, brandHue, accentHue, dark }: { ground: Lab; brandHue: number; accentHue: number; dark: boolean }): ShaderPalette;
```

Source: `native/packages/native-shaders-core/src/palettes.ts`

```tsx
export function paletteFrom(colors: readonly Lab[], ground: Lab): ShaderPalette;
```

Source: `native/packages/native-shaders-core/src/settings.ts`

```tsx
export type ShaderStrength = keyof typeof SHADER_STRENGTH;
```

Source: `native/packages/native-shaders-core/src/settings.ts`

```tsx
export function strengthOf(value: ShaderStrength | number, palette?: ShaderPalette): number;
```

Source: `native/packages/native-shaders-core/src/settings.ts`

```tsx
export function paramsOf(shader: ShaderDefinition, values: Partial<Record<string, number>> = {}): [number, number, number, number];
```

Source: `native/packages/native-shaders-core/src/settings.ts`

```tsx
export function densityFor(width: number, height: number, wanted: number, budget: number): number;
```

Source: `native/packages/native-shaders-core/src/shaders/burst.ts`

```tsx
export interface BurstFront {
  left: number;
  top: number;
  right: number;
  bottom: number;
  round: number;
  /** How far the change from old to new reaches on either side of the outline. */
  soft: number;
  /** How hard the front bends what it passes, 0 to 1. */
  force: number;
  /** Lengths are multiples of this: 1 on a box the size of a phone. */
  unit: number;
  /** The front has left the box, so nothing of the old content is left. */
  gone: boolean;
}
```

Source: `native/packages/native-shaders-core/src/shaders/burst.ts`

```tsx
export function burstFront(progress: number, width: number, height: number, x: number, y: number, corner = 0): BurstFront;
```

Source: `native/packages/native-shaders-core/src/shaders/surge.ts`

```tsx
export function surgeFront(progress: number): { at: number; soft: number; gone: boolean };
```

Source: `native/packages/native-shaders-core/src/types.ts`

```tsx
export type Lab = readonly [l: number, a: number, b: number];
```

Source: `native/packages/native-shaders-core/src/types.ts`

```tsx
export interface ShaderParam {
  default: number;
  min: number;
  max: number;
}
```

Source: `native/packages/native-shaders-core/src/types.ts`

```tsx
export type ShaderInputKind = "pointer" | "trail" | "taps" | "scroll";
```

Source: `native/packages/native-shaders-core/src/types.ts`

```tsx
export interface Sim {
  columns: number;
  rows: number;
  texels: Uint16Array;
}
```

Source: `native/packages/native-shaders-core/src/types.ts`

```tsx
export interface ShaderSim<Grid extends Sim = Sim> {
  kind: "water" | "fluid";
  /**
   * Cells of a grid: enough for a ripple a finger wide, and few enough for each frame. `phone` is a
   * browser on one. `native` is React Native, which does not compile this and takes some thirty times as long for a cell.
   */
  cells: { desktop: number; phone: number; native: number };
  create(width: number, height: number, cells: number): Grid;
  /** Moves the matter on. Returns true while it still moves. */
  step(sim: Grid, input: ShaderInputState, seconds: number): boolean;
  /** Writes `texels` for the shader, and returns them. */
  read(sim: Grid): Uint16Array;
  /** What reads the grid in a shader, for WebGL and for Skia. */
  glsl: string;
  sksl: string;
}
```

Source: `native/packages/native-shaders-core/src/types.ts`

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
  /** What it reacts to. Only these uniforms exist in the source. */
  input?: readonly ShaderInputKind[];
  /** Matter the finger moves. Needs an input of the finger. */
  sim?: ShaderSim;
}
```

Source: `native/packages/native-shaders-core/src/types.ts`

```tsx
export interface ShaderPalette {
  /** The surface the shader sits on. Weak strength moves every color towards it. */
  ground: Lab;
  /** Four colors that walk away from the ground: tint first, strongest last. */
  colors: readonly [Lab, Lab, Lab, Lab];
}
```

## Source files

- `native/packages/native-shaders-core/src/compose.ts`
- `native/packages/native-shaders-core/src/glsl.ts`
- `native/packages/native-shaders-core/src/grain.ts`
- `native/packages/native-shaders-core/src/index.ts`
- `native/packages/native-shaders-core/src/input.ts`
- `native/packages/native-shaders-core/src/matter/fluid.ts`
- `native/packages/native-shaders-core/src/matter/grid.ts`
- `native/packages/native-shaders-core/src/matter/water.ts`
- `native/packages/native-shaders-core/src/palettes.ts`
- `native/packages/native-shaders-core/src/settings.ts`
- `native/packages/native-shaders-core/src/shaders/aurora.ts`
- `native/packages/native-shaders-core/src/shaders/burst.ts`
- `native/packages/native-shaders-core/src/shaders/caustics.ts`
- `native/packages/native-shaders-core/src/shaders/chrome.ts`
- `native/packages/native-shaders-core/src/shaders/cloth.ts`
- `native/packages/native-shaders-core/src/shaders/contour.ts`
- `native/packages/native-shaders-core/src/shaders/current.ts`
- `native/packages/native-shaders-core/src/shaders/dots.ts`
- `native/packages/native-shaders-core/src/shaders/dust.ts`
- `native/packages/native-shaders-core/src/shaders/edge.ts`
- `native/packages/native-shaders-core/src/shaders/filaments.ts`
- `native/packages/native-shaders-core/src/shaders/filings.ts`
- `native/packages/native-shaders-core/src/shaders/film.ts`
- `native/packages/native-shaders-core/src/shaders/fluted.ts`
- `native/packages/native-shaders-core/src/shaders/foam.ts`
- `native/packages/native-shaders-core/src/shaders/gel.ts`
- `native/packages/native-shaders-core/src/shaders/halo.ts`
- `native/packages/native-shaders-core/src/shaders/index.ts`
- `native/packages/native-shaders-core/src/shaders/level.ts`
- `native/packages/native-shaders-core/src/shaders/liquid.ts`
- `native/packages/native-shaders-core/src/shaders/melt.ts`
- `native/packages/native-shaders-core/src/shaders/mesh.ts`
- `native/packages/native-shaders-core/src/shaders/nebula.ts`
- `native/packages/native-shaders-core/src/shaders/pins.ts`
- `native/packages/native-shaders-core/src/shaders/portal.ts`
- `native/packages/native-shaders-core/src/shaders/pull.ts`
- `native/packages/native-shaders-core/src/shaders/relief.ts`
- `native/packages/native-shaders-core/src/shaders/reveal.ts`
- `native/packages/native-shaders-core/src/shaders/ripple.ts`
- `native/packages/native-shaders-core/src/shaders/silk.ts`
- `native/packages/native-shaders-core/src/shaders/smoke.ts`
- `native/packages/native-shaders-core/src/shaders/stir.ts`
- `native/packages/native-shaders-core/src/shaders/strata.ts`
- `native/packages/native-shaders-core/src/shaders/surge.ts`
- `native/packages/native-shaders-core/src/shaders/swipe.ts`
- `native/packages/native-shaders-core/src/shaders/trail.ts`
- `native/packages/native-shaders-core/src/shaders/voice.ts`
- `native/packages/native-shaders-core/src/shaders/wake.ts`
- `native/packages/native-shaders-core/src/types.ts`
- `native/packages/native-shaders-core/package.json`
