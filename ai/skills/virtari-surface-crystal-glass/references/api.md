# @virtari-packages/surface-crystal-glass API snapshot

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

- `useCrystalGlass` (export) from `@virtari-packages/surface-crystal-glass/effect`; source: `packages/surface-crystal-glass/src/effect.ts`.
- `crystalPlan` (export) from `@virtari-packages/surface-crystal-glass/effect`; source: `packages/surface-crystal-glass/src/effect.ts`.
- `CrystalGlassMode` (type) from `@virtari-packages/surface-crystal-glass/effect`; source: `packages/surface-crystal-glass/src/effect.ts`.
- `CrystalGlassOptions` (type) from `@virtari-packages/surface-crystal-glass/effect`; source: `packages/surface-crystal-glass/src/effect.ts`.
- `enableCrystalGlass` (export) from `@virtari-packages/surface-crystal-glass/effect`; source: `packages/surface-crystal-glass/src/effect.ts`.

## Source type declarations

Source: `packages/surface-crystal-glass/src/effect.ts`

```tsx
export function enableCrystalGlass(root?: Document | HTMLElement | null, { mode }: CrystalGlassOptions = {}): () => void;
```

Source: `packages/surface-crystal-glass/src/react.ts`

```tsx
export function useCrystalGlass({ mode }: CrystalGlassOptions = {});
```

Source: `packages/surface-crystal-glass/src/still.ts`

```tsx
export type CrystalGlassMode = 'crystal' | 'liquid' | 'auto'
```

Source: `packages/surface-crystal-glass/src/still.ts`

```tsx
export type CrystalGlassOptions = {
  /** Default `crystal`. `data-vds-liquid-mode` on the element with `data-surface-style`, or above it, goes first. */
  mode?: CrystalGlassMode
}
```

Source: `packages/surface-crystal-glass/src/still.ts`

```tsx
export type StillGlass = 'control' | 'tinted' | 'card' | 'bar' | 'pane'
```

Source: `packages/surface-crystal-glass/src/still.ts`

```tsx
export function resolveMode(root: Element, fallback: CrystalGlassMode = 'crystal'): 'liquid' | 'crystal';
```

Source: `packages/surface-crystal-glass/src/still.ts`

```tsx
export function markStill(el: HTMLElement, kind: StillGlass, options: GlassLayerOptions);
```

Source: `packages/surface-crystal-glass/src/still.ts`

```tsx
export function unmarkStill(el: HTMLElement);
```

## Source files

- `packages/surface-crystal-glass/src/effect.ts`
- `packages/surface-crystal-glass/src/index.css`
- `packages/surface-crystal-glass/src/plan.ts`
- `packages/surface-crystal-glass/src/react.ts`
- `packages/surface-crystal-glass/src/still.ts`
- `packages/surface-crystal-glass/package.json`
