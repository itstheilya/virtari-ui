# @virtari-packages/surface-liquid-glass API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./dist/index.css",
  "./effect": {
    "import": {
      "types": "./dist/effect.d.ts",
      "default": "./dist/effect.js"
    },
    "require": {
      "types": "./dist/effect.d.cts",
      "default": "./dist/effect.cjs"
    }
  }
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `LiquidGlassOptions` (type) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `LIQUID_GLASS_SELECTOR` (export) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `enableLiquidGlass` (export) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.
- `useLiquidGlass` (export) from `@virtari-packages/surface-liquid-glass/effect`; source: `packages/surface-liquid-glass/src/effect.ts`.

## Source type declarations

Source: `packages/surface-liquid-glass/src/effect.ts`

```tsx
export interface LiquidGlassOptions {
  /** Which elements may become a lens, besides those marked `data-vds-liquid`. */
  selector?: string;
  /** Width of the curved band in px. Default: grows with the element, 5 to 18. */
  depth?: number;
  /** How far the very edge looks inwards, in px. Default: 1.25 times the depth. */
  bend?: number;
  /** How far red and blue part along the bend, 0 to 0.3. Costs two more passes. Default 0. */
  split?: number;
  /** Most lenses at once; those in view win, then the largest. Default 24. */
  maxLenses?: number;
  /** Also run on touch devices, where it costs more battery. Default false. */
  allowCoarsePointer?: boolean;
}
```

Source: `packages/surface-liquid-glass/src/effect.ts`

```tsx
export function enableLiquidGlass(root?: Document | HTMLElement, options: LiquidGlassOptions = {}): () => void;
```

Source: `packages/surface-liquid-glass/src/effect.ts`

```tsx
export function useLiquidGlass({ selector, depth, bend, split, maxLenses, allowCoarsePointer }: LiquidGlassOptions = {});
```

## Source files

- `packages/surface-liquid-glass/src/effect.ts`
- `packages/surface-liquid-glass/src/index.css`
- `packages/surface-liquid-glass/package.json`
