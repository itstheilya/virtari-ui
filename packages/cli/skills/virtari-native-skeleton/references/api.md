# @virtari-packages/native-skeleton API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Skeleton` (export) from `@virtari-packages/native-skeleton`; source: `native/packages/native-skeleton/src/index.ts`.
- `SkeletonProps` (type) from `@virtari-packages/native-skeleton`; source: `native/packages/native-skeleton/src/index.ts`.
- `SkeletonSwap` (export) from `@virtari-packages/native-skeleton`; source: `native/packages/native-skeleton/src/index.ts`.
- `SkeletonSwapProps` (type) from `@virtari-packages/native-skeleton`; source: `native/packages/native-skeleton/src/index.ts`.

## Source type declarations

Source: `native/packages/native-skeleton/src/Skeleton.tsx`

```tsx
export interface SkeletonProps extends Omit<ViewProps, "ref" | "children" | "style"> {
  /** Points or a percentage. Default: the full width. */
  width?: DimensionValue;
  height?: DimensionValue;
  /** For an avatar or a round button. Give it one size; the other follows. */
  circle?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-skeleton/src/Skeleton.tsx`

```tsx
export function Skeleton({ width, height, circle = false, style, ref, ...props }: SkeletonProps);
```

Source: `native/packages/native-skeleton/src/SkeletonSwap.tsx`

```tsx
export interface SkeletonSwapProps extends Omit<ViewProps, "ref"> {
  /** While true the placeholder shows. When it turns false the content fades in under it. */
  loading: boolean;
  /** Skeletons laid out like the content they stand for. */
  placeholder: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-skeleton/src/SkeletonSwap.tsx`

```tsx
export function SkeletonSwap({ loading, placeholder, children, accessibilityState, ref, ...props }: SkeletonSwapProps);
```

## Source files

- `native/packages/native-skeleton/src/index.ts`
- `native/packages/native-skeleton/src/Skeleton.tokens.ts`
- `native/packages/native-skeleton/src/Skeleton.tsx`
- `native/packages/native-skeleton/src/SkeletonSwap.tsx`
- `native/packages/native-skeleton/package.json`
