# @virtari-packages/react-flag API snapshot

Version: 0.3.0. Export entry points (exact package.json map):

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
  "./styles": {
    "style": "./dist/Flag.css",
    "default": "./dist/Flag.css"
  },
  "./tokens": {
    "style": "./dist/Flag.tokens.css",
    "default": "./dist/Flag.tokens.css"
  }
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `Flag` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `FlagProps` (type) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `FlagCoreProps` (type) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `FlagSize` (type) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `countryCodes` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `hasFlag` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `CountryCode` (type) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.
- `flagManifest` (export) from `@virtari-packages/react-flag`; source: `packages/react-flag/src/index.ts`.

## Source type declarations

Source: `packages/react-flag/src/Flag.tsx`

```tsx
export type FlagSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | number;
```

Source: `packages/react-flag/src/Flag.tsx`

```tsx
export interface FlagCoreProps extends Omit<SVGProps<SVGSVGElement>, "title"> {
  /** Size preset — shares ramp with Input/Button/etc. Pass a number for a raw inline-size. */
  size?: FlagSize;
  /** `true` → subtle 2px corner · `"full"` → circular · `false` → hard corners. Default `true`. */
  rounded?: boolean | "full";
  /** Renders an accessible `<title>` inside the SVG. Without it, the flag is aria-hidden. */
  title?: string;
}
```

Source: `packages/react-flag/src/Flag.tsx`

```tsx
export interface FlagProps extends FlagCoreProps {
  /** ISO 3166-1 alpha-2 code (plus supported sub-regions like `gb-eng`). */
  code: CountryCode;
  /** Optional fallback node while the flag chunk is loading. Defaults to an invisible placeholder of the same aspect ratio. */
  fallback?: React.ReactNode;
}
```

Source: `packages/react-flag/src/Flag.tsx`

```tsx
export function Flag({ code, fallback, style, ...rest }: FlagProps);
```

## Source files

- `packages/react-flag/src/Flag.css`
- `packages/react-flag/src/Flag.tokens.css`
- `packages/react-flag/src/Flag.tsx`
- `packages/react-flag/src/index.ts`
- `packages/react-flag/package.json`
