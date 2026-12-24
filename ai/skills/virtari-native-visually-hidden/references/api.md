# @virtari-packages/native-visually-hidden API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `VisuallyHidden` (export) from `@virtari-packages/native-visually-hidden`; source: `native/packages/native-visually-hidden/src/index.ts`.
- `VisuallyHiddenProps` (type) from `@virtari-packages/native-visually-hidden`; source: `native/packages/native-visually-hidden/src/index.ts`.

## Source type declarations

Source: `native/packages/native-visually-hidden/src/VisuallyHidden.tsx`

```tsx
export interface VisuallyHiddenProps extends Omit<TextProps, "ref"> {
  /** Hides the only child instead of adding a text element. */
  asChild?: boolean;
  ref?: Ref<TextRef>;
}
```

Source: `native/packages/native-visually-hidden/src/VisuallyHidden.tsx`

```tsx
export function VisuallyHidden({ asChild = false, style, ref, ...props }: VisuallyHiddenProps);
```

## Source files

- `native/packages/native-visually-hidden/src/index.ts`
- `native/packages/native-visually-hidden/src/VisuallyHidden.tsx`
- `native/packages/native-visually-hidden/package.json`
