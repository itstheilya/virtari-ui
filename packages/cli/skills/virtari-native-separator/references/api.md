# @virtari-packages/native-separator API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Separator` (export) from `@virtari-packages/native-separator`; source: `native/packages/native-separator/src/index.ts`.
- `SeparatorProps` (type) from `@virtari-packages/native-separator`; source: `native/packages/native-separator/src/index.ts`.

## Source type declarations

Source: `native/packages/native-separator/src/Separator.tsx`

```tsx
export interface SeparatorProps extends Omit<ViewProps, "ref" | "children"> {
  orientation?: "horizontal" | "vertical";
  /** Only a line to look at. Pass false when it separates sections a reader should know about. */
  decorative?: boolean;
  /** Words in the middle of a horizontal line. They are always read. */
  label?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-separator/src/Separator.tsx`

```tsx
export function Separator({ orientation = "horizontal", decorative = true, label, style, ref, ...props }: SeparatorProps);
```

## Source files

- `native/packages/native-separator/src/index.ts`
- `native/packages/native-separator/src/Separator.tokens.ts`
- `native/packages/native-separator/src/Separator.tsx`
- `native/packages/native-separator/package.json`
