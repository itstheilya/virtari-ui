# @virtari-packages/native-surface-glass API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `glass` (export) from `@virtari-packages/native-surface-glass`; source: `native/packages/native-surface-glass/src/index.ts`.
- `BlurMaterial` (export) from `@virtari-packages/native-surface-glass`; source: `native/packages/native-surface-glass/src/index.ts`.
- `alpha` (export) from `@virtari-packages/native-surface-glass`; source: `native/packages/native-surface-glass/src/index.ts`.
- `seeThrough` (export) from `@virtari-packages/native-surface-glass`; source: `native/packages/native-surface-glass/src/index.ts`.

## Source type declarations

Source: `native/packages/native-surface-glass/src/seeThrough.ts`

```tsx
export function seeThrough(scheme: ColorScheme, n: Neutral, plain: boolean, kind: "glass" | "liquid", opacity: number, base: Material, cast: string): Material;
```

## Source files

- `native/packages/native-surface-glass/src/BlurMaterial.tsx`
- `native/packages/native-surface-glass/src/index.ts`
- `native/packages/native-surface-glass/src/seeThrough.ts`
- `native/packages/native-surface-glass/package.json`
