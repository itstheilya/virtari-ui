# @virtari-packages/native-alert-dialog API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `AlertDialog` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogTrigger` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogContent` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogHeader` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogBody` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogFooter` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogTitle` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogDescription` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogAction` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogCancel` (export) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogProps` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogContentProps` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogActionProps` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogCancelProps` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogAnimation` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogBackdrop` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogHeaderVariant` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogIntent` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.
- `AlertDialogSize` (type) from `@virtari-packages/native-alert-dialog`; source: `native/packages/native-alert-dialog/src/index.ts`.

## Source type declarations

Source: `native/packages/native-alert-dialog/src/AlertDialog.tsx`

```tsx
export type AlertDialogProps = DialogProps;
```

Source: `native/packages/native-alert-dialog/src/AlertDialog.tsx`

```tsx
export interface AlertDialogContentProps extends Omit<DialogContentProps, "role" | "showCloseButton" | "closeButtonLabel" | "preventCloseOnOutsideClick" | "preventCloseOnEscape"> {}
```

Source: `native/packages/native-alert-dialog/src/AlertDialog.tsx`

```tsx
export function AlertDialogContent({ intent = "destructive", children, ...props }: AlertDialogContentProps);
```

Source: `native/packages/native-alert-dialog/src/AlertDialog.tsx`

```tsx
export interface AlertDialogActionProps extends ButtonProps {
  /** Puts the behaviour on your own button. */
  asChild?: boolean;
  children?: ReactNode;
}
```

Source: `native/packages/native-alert-dialog/src/AlertDialog.tsx`

```tsx
export function AlertDialogAction({ asChild = false, onPress, children, ...props }: AlertDialogActionProps);
```

Source: `native/packages/native-alert-dialog/src/AlertDialog.tsx`

```tsx
export function AlertDialogCancel({ asChild = false, onPress, children, ref, ...props }: AlertDialogActionProps);
```

## Source files

- `native/packages/native-alert-dialog/src/AlertDialog.tsx`
- `native/packages/native-alert-dialog/src/index.ts`
- `native/packages/native-alert-dialog/package.json`
