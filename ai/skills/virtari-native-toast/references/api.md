# @virtari-packages/native-toast API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Toaster` (export) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToasterProps` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `toast` (export) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `useToast` (export) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastConfirmOptions` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastPromiseMessages` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastUndoOptions` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `UseToastReturn` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `createToastId` (export) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `toastStore` (export) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastActionConfig` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastActionVariant` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastActions` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastData` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastOptions` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastPosition` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastTimerMode` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.
- `ToastType` (type) from `@virtari-packages/native-toast`; source: `native/packages/native-toast/src/index.ts`.

## Source type declarations

Source: `native/packages/native-toast/src/swipe.ts`

```tsx
export interface Swipe {
  /** Sideways, or along the edge the stack hangs from. */
  across: boolean;
  /** Points moved and points a second, signed. */
  moved: number;
  speed: number;
  /** The side edge the toast sits at: 1 right, -1 left, 0 in the middle. */
  toward: -1 | 0 | 1;
  /** 1 for a stack at the top, -1 at the bottom. */
  side: 1 | -1;
  threshold: number;
}
```

Source: `native/packages/native-toast/src/swipe.ts`

```tsx
export function swipeAllowed(across: boolean, way: number, toward: number, side: number): boolean;
```

Source: `native/packages/native-toast/src/swipe.ts`

```tsx
export function swipeDismisses({ across, moved, speed, toward, side, threshold }: Swipe): boolean;
```

Source: `native/packages/native-toast/src/Toast.tokens.ts`

```tsx
export function toastInk({ color }: Theme, type: ToastType);
```

Source: `native/packages/native-toast/src/toast.ts`

```tsx
export interface ToastPromiseMessages<T> {
  loading: ReactNode;
  success: Message<T>;
  error: Message<unknown>;
  description?: ReactNode;
  successDescription?: Message<T>;
  errorDescription?: Message<unknown>;
}
```

Source: `native/packages/native-toast/src/toast.ts`

```tsx
export interface ToastConfirmOptions extends Omit<ToastOptions, "title" | "description" | "action" | "actions"> {
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  confirmVariant?: ToastActionConfig["variant"];
  cancelVariant?: ToastActionConfig["variant"];
}
```

Source: `native/packages/native-toast/src/toast.ts`

```tsx
export interface ToastUndoOptions extends Omit<ToastOptions, "title" | "description" | "action" | "actions"> {
  undoLabel?: ReactNode;
}
```

Source: `native/packages/native-toast/src/toast.ts`

```tsx
export interface UseToastReturn {
  toasts: readonly ToastData[];
  toast: typeof toast;
  dismiss: (id?: string) => void;
  dismissAll: () => void;
}
```

Source: `native/packages/native-toast/src/toast.ts`

```tsx
export function useToast(): UseToastReturn;
```

Source: `native/packages/native-toast/src/Toaster.tsx`

```tsx
export interface ToasterProps {
  position?: ToastPosition;
  /** Milliseconds a plain toast stays. Errors and toasts with actions stay longer. */
  duration?: number;
  visibleToasts?: number;
  /** Shows the stack open from the start. */
  expand?: boolean;
  /** Points a slow sideways swipe has to cover. Toward the edge, where there is less room, half of it. */
  swipeThreshold?: number;
  /** Oldest ones go when there are more. */
  maxToasts?: number;
  timerMode?: ToastTimerMode;
  closeLabel?: string;
  /** Names the region for a screen reader. */
  label?: string;
  /** Spoken before the title, because the icon is only drawn. */
  typeLabels?: Partial<Record<ToastType, string>>;
}
```

Source: `native/packages/native-toast/src/Toaster.tsx`

```tsx
export function Toaster({
  position = "top-right", duration = 4000, visibleToasts = 3, expand = false, swipeThreshold = 80, maxToasts, timerMode = "parallel",
  closeLabel = "Close notification", label = "Notifications", typeLabels,
}: ToasterProps);
```

Source: `native/packages/native-toast/src/ToastItem.tsx`

```tsx
export interface ToastPlace {
  index: number;
  /** Points from the edge, always positive. */
  distance: number;
  /** Closed, every toast is as tall as the front one. */
  height: number | undefined;
  open: boolean;
  /** Pushed past the visible ones: faded out, its time on hold. */
  hidden: boolean;
  /** Others are folded behind it. */
  folded: boolean;
}
```

Source: `native/packages/native-toast/src/ToastItem.tsx`

```tsx
export function ToastItem({ toast, place, bottom, toward, paused, reader, timerMode, threshold, closeLabel, typeLabels, onHeight, onHold, onToggle }: ToastItemProps);
```

Source: `native/packages/native-toast/src/types.ts`

```tsx
export type ToastType = "success" | "error" | "warning" | "info" | "loading" | "default";
```

Source: `native/packages/native-toast/src/types.ts`

```tsx
export type ToastPosition = "top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right";
```

Source: `native/packages/native-toast/src/types.ts`

```tsx
export type ToastActionVariant = "primary" | "secondary" | "ghost" | "danger" | "success";
```

Source: `native/packages/native-toast/src/types.ts`

```tsx
export type ToastTimerMode = "parallel" | "sequential";
```

Source: `native/packages/native-toast/src/types.ts`

```tsx
export interface ToastActionConfig {
  label: ReactNode;
  onPress: () => void;
  variant?: ToastActionVariant;
  /** Default true. */
  closeOnPress?: boolean;
}
```

Source: `native/packages/native-toast/src/types.ts`

```tsx
export interface ToastActions { primary?: ToastActionConfig; secondary?: ToastActionConfig }
```

Source: `native/packages/native-toast/src/types.ts`

```tsx
export interface ToastOptions {
  /** The same id replaces the toast that has it. */
  id?: string;
  type?: ToastType;
  title?: ReactNode;
  description?: ReactNode;
  action?: ToastActionConfig;
  actions?: ToastActions;
  /** Milliseconds, 0 to stay. Without it: 4 seconds, 8 for an error, 10 with an action, and loading stays. */
  duration?: number;
  /** Close button and swipe. Default true. */
  dismissible?: boolean;
  icon?: ReactNode | false;
}
```

Source: `native/packages/native-toast/src/types.ts`

```tsx
export interface ToastData extends Omit<ToastOptions, "id" | "type" | "duration" | "dismissible"> {
  id: string;
  type: ToastType;
  duration: number;
  dismissible: boolean;
  createdAt: number;
  /** On its way out. */
  closing: boolean;
}
```

## Source files

- `native/packages/native-toast/src/index.ts`
- `native/packages/native-toast/src/store.ts`
- `native/packages/native-toast/src/swipe.ts`
- `native/packages/native-toast/src/Toast.tokens.ts`
- `native/packages/native-toast/src/toast.ts`
- `native/packages/native-toast/src/Toaster.tsx`
- `native/packages/native-toast/src/ToastItem.tsx`
- `native/packages/native-toast/src/types.ts`
- `native/packages/native-toast/package.json`
