# @virtari-packages/native-copy-button API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `CopyButton` (export) from `@virtari-packages/native-copy-button`; source: `native/packages/native-copy-button/src/index.ts`.
- `CopyButtonProps` (type) from `@virtari-packages/native-copy-button`; source: `native/packages/native-copy-button/src/index.ts`.
- `CopyButtonSize` (type) from `@virtari-packages/native-copy-button`; source: `native/packages/native-copy-button/src/index.ts`.
- `CopyButtonVariant` (type) from `@virtari-packages/native-copy-button`; source: `native/packages/native-copy-button/src/index.ts`.

## Source type declarations

Source: `native/packages/native-copy-button/src/CopyButton.tokens.ts`

```tsx
export type CopyButtonVariant = "ghost" | "outline" | "soft";
```

Source: `native/packages/native-copy-button/src/CopyButton.tokens.ts`

```tsx
export type CopyButtonSize = "2xs" | "xs" | "sm" | "md" | "lg";
```

Source: `native/packages/native-copy-button/src/CopyButton.tokens.ts`

```tsx
export type CopyStatus = "idle" | "copied" | "error";
```

Source: `native/packages/native-copy-button/src/CopyButton.tokens.ts`

```tsx
export function copyPaint({ color }: Theme, variant: CopyButtonVariant, status: CopyStatus, pressed: boolean);
```

Source: `native/packages/native-copy-button/src/CopyButton.tsx`

```tsx
export interface CopyButtonProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "asChild"> {
  /** What goes to the clipboard. */
  text: string;
  /** How long the result stays, in milliseconds. */
  feedbackMs?: number;
  variant?: CopyButtonVariant;
  size?: CopyButtonSize;
  /** Words beside the icon. */
  label?: string;
  /** Replaces the label after a copy, and is announced. */
  copiedLabel?: string;
  /** Name of the button when it has no visible label. */
  copyLabel?: string;
  /** Announced when copying fails. */
  errorLabel?: string;
  onCopied?: () => void;
  onCopyError?: (error: unknown) => void;
}
```

Source: `native/packages/native-copy-button/src/CopyButton.tsx`

```tsx
export function CopyButton({
  text, feedbackMs = 2000, variant = "ghost", size = "sm", label, copiedLabel = "Copied", copyLabel = "Copy to clipboard", errorLabel = "Could not copy",
  onCopied, onCopyError, onPress, disabled, accessibilityLabel, style, ...props
}: CopyButtonProps);
```

## Source files

- `native/packages/native-copy-button/src/CopyButton.tokens.ts`
- `native/packages/native-copy-button/src/CopyButton.tsx`
- `native/packages/native-copy-button/src/index.ts`
- `native/packages/native-copy-button/package.json`
