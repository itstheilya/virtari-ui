# @virtari-packages/react-wave API snapshot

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

- `playWave` (export) from `@virtari-packages/react-wave`; source: `packages/react-wave/src/index.ts`.
- `prepareWave` (export) from `@virtari-packages/react-wave`; source: `packages/react-wave/src/index.ts`.
- `WaveFrom` (type) from `@virtari-packages/react-wave`; source: `packages/react-wave/src/index.ts`.
- `WaveOptions` (type) from `@virtari-packages/react-wave`; source: `packages/react-wave/src/index.ts`.
- `themeWave` (export) from `@virtari-packages/react-wave`; source: `packages/react-wave/src/index.ts`.
- `ThemeWaveOptions` (type) from `@virtari-packages/react-wave`; source: `packages/react-wave/src/index.ts`.

## Source type declarations

Source: `packages/react-wave/src/lens.ts`

```tsx
export function canBend(): boolean;
```

Source: `packages/react-wave/src/lens.ts`

```tsx
export interface Lens {
  /** For `backdrop-filter`. */
  url: string;
  /** Places the map and sets how far it pushes and how much it blurs, in pixels. */
  set(x: number, y: number, width: number, height: number, push: number, blur: number): void;
}
```

Source: `packages/react-wave/src/lens.ts`

```tsx
export function lensHost(): SVGSVGElement;
```

Source: `packages/react-wave/src/lens.ts`

```tsx
export function leanLens(svg: SVGSVGElement, width: number, height: number, x: number, y: number);
```

Source: `packages/react-wave/src/lens.ts`

```tsx
export function frontLens(svg: SVGSVGElement, width: number, height: number, frontAt: (progress: number) => BurstFront, rim: number, edge: number);
```

Source: `packages/react-wave/src/theme.ts`

```tsx
export interface ThemeWaveOptions {
  /** Where the band begins, or `origin` for a ring that leaves the switch. Default `top`. */
  from?: WaveFrom;
  /** Colors on the way to dark and on the way to light. Default `dusk` and `tide`. */
  dark?: ShaderPaletteInput;
  light?: ShaderPaletteInput;
}
```

Source: `packages/react-wave/src/theme.ts`

```tsx
export function themeWave({ from, dark = "dusk", light = "tide" }: ThemeWaveOptions = {});
```

Source: `packages/react-wave/src/wave.ts`

```tsx
export type WaveFrom = "origin" | "top" | "bottom" | "start" | "end";
```

Source: `packages/react-wave/src/wave.ts`

```tsx
export interface WaveOptions {
  /** The box the wave crosses, such as a card. Default the whole page. */
  target?: Element | null;
  /**
   * Changes the content. React state set inside is rendered at once, and the new
   * content shows behind the wave. Without it the wave only passes, as for a confirmation.
   */
  update?: () => void;
  /** `origin`, a ring that leaves one place, or a side, from which a broad band crosses. Default `origin`. */
  from?: WaveFrom;
  /** What was pressed, or a point in the viewport. The ring leaves from it, and a band is centered on it. Default the middle. */
  origin?: Element | Point | null;
  /**
   * A palette of the shaders, or one to four CSS colors. Default `brand`, the
   * colors of the box around it. When the
   * update changes the theme, give one for each theme that it can turn to.
   */
  palette?: ShaderPaletteInput | { dark: ShaderPaletteInput; light: ShaderPaletteInput };
  /** Before a band crosses, the page leans towards `origin` for a moment. Default true for the page, false for a box. */
  lean?: boolean;
}
```

Source: `packages/react-wave/src/wave.ts`

```tsx
export function prepareWave(from: WaveFrom = "origin"): void;
```

Source: `packages/react-wave/src/wave.ts`

```tsx
export async function playWave(options: WaveOptions = {}): Promise<void>;
```

## Source files

- `packages/react-wave/src/index.ts`
- `packages/react-wave/src/lens.ts`
- `packages/react-wave/src/theme.ts`
- `packages/react-wave/src/wave.ts`
- `packages/react-wave/package.json`
