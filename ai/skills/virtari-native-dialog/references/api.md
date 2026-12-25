# @virtari-packages/native-dialog API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Dialog` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogTrigger` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogClose` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogContent` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogHeader` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogBody` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogFooter` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogTitle` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogDescription` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogCloseIcon` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogTriggerProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogCloseProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogContentProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogHeaderProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogBodyProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogTitleProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogDescriptionProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogCloseIconProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogAnimation` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogBackdrop` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogHeaderVariant` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogIntent` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `DialogSize` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `ModalContextValue` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `ModalContext` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `useModalContext` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `ModalRootOptions` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `useModalRoot` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `ModalTriggerProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `ModalTrigger` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `ModalClose` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `Section` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `Sections` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `SectionContext` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `useSections` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `useSection` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/disclosure.tsx`.
- `useModalArea` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `ModalArea` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `ModalScroll` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `useScrollState` (export) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `ModalScrollProps` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.
- `ScrollState` (type) from `@virtari-packages/native-dialog`; source: `native/packages/native-dialog/src/index.ts`.

## Source type declarations

Source: `native/packages/native-dialog/src/area.ts`

```tsx
export interface ModalArea {
  /** Give both to the full-screen view the panel is placed in. */
  ref: { current: ViewRef | null };
  onLayout: (event: LayoutChangeEvent) => void;
  width: number;
  height: number;
  /** Points of this area the keyboard covers, as soon as it starts to move. */
  keyboard: number;
  /** The same, animated along with the keyboard. */
  keyboardInset: SharedValue<number>;
}
```

Source: `native/packages/native-dialog/src/area.ts`

```tsx
export function useModalArea(active: boolean): ModalArea;
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export type DialogSize = "sm" | "md" | "lg" | "xl" | "full";
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export type DialogAnimation = "scale" | "fade" | "slide-up" | "slide-down" | "zoom" | "bounce" | "none";
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export type DialogIntent = "default" | "destructive" | "warning" | "success" | "info";
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export type DialogBackdrop = "default" | "light" | "none";
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export type DialogHeaderVariant = "plain" | "bordered";
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export interface DialogMetrics { width: number; padding: number; gap: number; title: HeadingSize }
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export function dialogMetrics({ layout, space, spacing }: Theme, size: DialogSize): DialogMetrics;
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export interface DialogMotion { spring: SpringName; enter: number; exit: number; shift: number; time: number }
```

Source: `native/packages/native-dialog/src/Dialog.tokens.ts`

```tsx
export function intentColor({ color }: Theme, intent: DialogIntent): string | null;
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export interface DialogProps extends ModalRootOptions {
  children?: ReactNode;
}
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export function Dialog({ children, ...options }: DialogProps);
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export type DialogTriggerProps = ModalTriggerProps;
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export type DialogCloseProps = ModalTriggerProps;
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export interface DialogContentProps extends Omit<ViewProps, "role" | "ref" | "style"> {
  role?: "dialog" | "alertdialog";
  /** Widest it may be: sm 384, md 512, lg 768, xl 1024, or the whole screen. */
  size?: DialogSize;
  animation?: DialogAnimation;
  /** Colored strip along the top. The title still has to say what it means. */
  intent?: DialogIntent;
  backdrop?: DialogBackdrop;
  /** Fills the window when it is narrow or short: a phone either way up, or a small split window. */
  responsive?: boolean;
  showCloseButton?: boolean;
  closeButtonLabel?: string;
  preventCloseOnOutsideClick?: boolean;
  /** Also blocks the Android back button. */
  preventCloseOnEscape?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export function DialogContent(props: DialogContentProps);
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export interface DialogHeaderProps extends ViewProps {
  /** `bordered` adds a line below. A plain header gets one while content scrolls under it. */
  variant?: DialogHeaderVariant;
}
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export function DialogHeader({ variant = "plain", style, children, ...props }: DialogHeaderProps);
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export interface DialogBodyProps extends Omit<ScrollViewProps, "onScroll" | "ref"> {}
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export function DialogBody({ contentContainerStyle, children, ...props }: DialogBodyProps);
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export function DialogFooter({ style, children, ...props }: ViewProps);
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export type DialogTitleProps = HeadingProps;
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export function DialogTitle({ style, ...props }: DialogTitleProps);
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export type DialogDescriptionProps = TextProps;
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export function DialogDescription(props: DialogDescriptionProps);
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export interface DialogCloseIconProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "asChild" | "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
```

Source: `native/packages/native-dialog/src/Dialog.tsx`

```tsx
export function DialogCloseIcon({ accessibilityLabel = "Close", onPress, style, children, ...props }: DialogCloseIconProps);
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export interface ModalContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: { current: ViewRef | null };
  titleId: string;
  descriptionId: string;
}
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export function useModalContext(part: string): ModalContextValue;
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export interface ModalRootOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export function useModalRoot({ open: controlled, defaultOpen = false, onOpenChange }: ModalRootOptions): ModalContextValue;
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export interface ModalTriggerProps extends Omit<PressableProps, "children"> {
  children?: ReactNode;
}
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export function ModalTrigger({ onPress, ref, accessibilityState, ...props }: ModalTriggerProps);
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export function ModalClose({ onPress, ...props }: ModalTriggerProps);
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export type Section = "title" | "description" | "header" | "body" | "footer" | "close";
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export type Sections = Partial<Record<Section, number>>;
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export function useSections();
```

Source: `native/packages/native-dialog/src/disclosure.tsx`

```tsx
export function useSection(section: Section): Sections;
```

Source: `native/packages/native-dialog/src/ModalScroll.tsx`

```tsx
export interface ScrollState {
  ref: AnimatedRef<Animated.ScrollView>;
  offset: SharedValue<number>;
  /** How far it can scroll. */
  max: SharedValue<number>;
  /** While 0 or more, the content is held at this offset. */
  hold: SharedValue<number>;
}
```

Source: `native/packages/native-dialog/src/ModalScroll.tsx`

```tsx
export function useScrollState(): ScrollState;
```

Source: `native/packages/native-dialog/src/ModalScroll.tsx`

```tsx
export interface ModalScrollProps extends Omit<ScrollViewProps, "onScroll" | "ref"> {
  state: ScrollState;
  /** Points the keyboard covers. A change brings the focused field back into view. */
  keyboard: number;
  /** Draws a line under the header once content has scrolled beneath it. */
  edge?: boolean;
}
```

Source: `native/packages/native-dialog/src/ModalScroll.tsx`

```tsx
export function ModalScroll({ state, keyboard, edge = false, style, children, ...props }: ModalScrollProps);
```

## Source files

- `native/packages/native-dialog/src/area.ts`
- `native/packages/native-dialog/src/Dialog.tokens.ts`
- `native/packages/native-dialog/src/Dialog.tsx`
- `native/packages/native-dialog/src/disclosure.tsx`
- `native/packages/native-dialog/src/index.ts`
- `native/packages/native-dialog/src/ModalScroll.tsx`
- `native/packages/native-dialog/package.json`
