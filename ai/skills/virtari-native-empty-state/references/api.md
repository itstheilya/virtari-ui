# @virtari-packages/native-empty-state API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `EmptyState` (export) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateActions` (export) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateDescription` (export) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateIcon` (export) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateTitle` (export) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateActionsProps` (type) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateDescriptionProps` (type) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateIconProps` (type) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateProps` (type) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateTitleProps` (type) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateOrientation` (type) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.
- `EmptyStateSize` (type) from `@virtari-packages/native-empty-state`; source: `native/packages/native-empty-state/src/index.ts`.

## Source type declarations

Source: `native/packages/native-empty-state/src/EmptyState.tokens.ts`

```tsx
export type EmptyStateSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-empty-state/src/EmptyState.tokens.ts`

```tsx
export type EmptyStateOrientation = "vertical" | "horizontal";
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export interface EmptyStateProps extends Omit<ViewProps, "ref"> {
  size?: EmptyStateSize;
  /** `horizontal` puts the icon beside the words, for a narrow band inside a page. */
  orientation?: EmptyStateOrientation;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export function EmptyState({ size = "md", orientation = "vertical", style, children, ref, ...props }: EmptyStateProps);
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export interface EmptyStateIconProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export function EmptyStateIcon({ children, ref, ...props }: EmptyStateIconProps);
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export type EmptyStateTitleProps = HeadingProps;
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export function EmptyStateTitle({ level = 3, ...props }: EmptyStateTitleProps);
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export type EmptyStateDescriptionProps = TextProps;
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export function EmptyStateDescription(props: EmptyStateDescriptionProps);
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export interface EmptyStateActionsProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-empty-state/src/EmptyState.tsx`

```tsx
export function EmptyStateActions({ style, children, ref, ...props }: EmptyStateActionsProps);
```

## Source files

- `native/packages/native-empty-state/src/EmptyState.tokens.ts`
- `native/packages/native-empty-state/src/EmptyState.tsx`
- `native/packages/native-empty-state/src/index.ts`
- `native/packages/native-empty-state/package.json`
