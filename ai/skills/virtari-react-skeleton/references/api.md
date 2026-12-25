# @virtari-packages/react-skeleton API snapshot

Version: 0.4.0. Export entry points (exact package.json map):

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
  "./styles": "./dist/Skeleton.css"
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `Skeleton` (export) from `@virtari-packages/react-skeleton`; source: `packages/react-skeleton/src/index.ts`.
- `SkeletonProps` (type) from `@virtari-packages/react-skeleton`; source: `packages/react-skeleton/src/index.ts`.
- `SkeletonGroup` (export) from `@virtari-packages/react-skeleton`; source: `packages/react-skeleton/src/index.ts`.
- `SkeletonGroupProps` (type) from `@virtari-packages/react-skeleton`; source: `packages/react-skeleton/src/index.ts`.
- `SkeletonSwap` (export) from `@virtari-packages/react-skeleton`; source: `packages/react-skeleton/src/index.ts`.
- `SkeletonSwapProps` (type) from `@virtari-packages/react-skeleton`; source: `packages/react-skeleton/src/index.ts`.

## Source type declarations

Source: `packages/react-skeleton/src/Skeleton.tsx`

```tsx
export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Fixed width (CSS value) */
  width?: string | number;
  /** Fixed height (CSS value) */
  height?: string | number;
  /** Render as a circle (sets border-radius to 50%) */
  circle?: boolean;
  /** `wave` passes a soft light over it, `none` holds it still. Default: `pulse`. Inside a `SkeletonGroup` the group moves instead. */
  animation?: "pulse" | "wave" | "none";
  ref?: Ref<HTMLDivElement>;
}
```

Source: `packages/react-skeleton/src/Skeleton.tsx`

```tsx
export function Skeleton({
  width,
  height,
  circle = false,
  animation = "pulse",
  className,
  style,
  ref,
  ...props
}: SkeletonProps);
```

Source: `packages/react-skeleton/src/SkeletonGroup.tsx`

```tsx
export interface SkeletonGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: Ref<HTMLDivElement>;
}
```

Source: `packages/react-skeleton/src/SkeletonGroup.tsx`

```tsx
export function SkeletonGroup({ className, ref, ...props }: SkeletonGroupProps);
```

Source: `packages/react-skeleton/src/SkeletonSwap.tsx`

```tsx
export interface SkeletonSwapProps extends React.HTMLAttributes<HTMLDivElement> {
  /** While true the placeholder shows; when it turns false the content fades in over it. */
  loading: boolean;
  /** Skeletons laid out like the content they stand for. */
  placeholder: ReactNode;
  ref?: Ref<HTMLDivElement>;
}
```

Source: `packages/react-skeleton/src/SkeletonSwap.tsx`

```tsx
export function SkeletonSwap({
  loading,
  placeholder,
  className,
  children,
  ref,
  ...props
}: SkeletonSwapProps);
```

## Source files

- `packages/react-skeleton/src/index.ts`
- `packages/react-skeleton/src/Skeleton.css`
- `packages/react-skeleton/src/Skeleton.tsx`
- `packages/react-skeleton/src/SkeletonGroup.tsx`
- `packages/react-skeleton/src/SkeletonSwap.tsx`
- `packages/react-skeleton/package.json`
