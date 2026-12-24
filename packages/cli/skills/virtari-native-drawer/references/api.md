# @virtari-packages/native-drawer API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Drawer` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerTrigger` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerClose` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerContent` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerHeader` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerTitle` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerDescription` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerBody` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerFooter` (export) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerProps` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerTriggerProps` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerCloseProps` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerContentProps` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerHeaderProps` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerTitleProps` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerDescriptionProps` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerBodyProps` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerDeclaredSize` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerSnapPoint` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerDirection` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerHeaderVariant` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerIndicatorPlacement` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerSizeMode` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.
- `DrawerSnapBehavior` (type) from `@virtari-packages/native-drawer`; source: `native/packages/native-drawer/src/index.ts`.

## Source type declarations

Source: `native/packages/native-drawer/src/Drawer.tokens.ts`

```tsx
export type DrawerDirection = "top" | "bottom" | "left" | "right";
```

Source: `native/packages/native-drawer/src/Drawer.tokens.ts`

```tsx
export type DrawerSizeMode = "adaptive" | "full" | "fixed";
```

Source: `native/packages/native-drawer/src/Drawer.tokens.ts`

```tsx
export type DrawerIndicatorPlacement = "inside" | "outside" | "progress" | "hidden";
```

Source: `native/packages/native-drawer/src/Drawer.tokens.ts`

```tsx
export type DrawerHeaderVariant = "plain" | "bordered";
```

Source: `native/packages/native-drawer/src/Drawer.tokens.ts`

```tsx
export function drawerMetrics({ spacing, space }: Theme);
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export type DrawerSnapPoint = number;
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export type DrawerDeclaredSize = number | ((room: { width: number; height: number }) => number);
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export interface DrawerProps extends ModalRootOptions, Partial<Settings> {
  activeSnapPoint?: DrawerSnapPoint;
  /** Defaults to the last one listed. */
  defaultSnapPoint?: DrawerSnapPoint;
  onActiveSnapPointChange?: (value: DrawerSnapPoint) => void;
  children?: ReactNode;
}
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export function Drawer({
  children, open, defaultOpen, onOpenChange, activeSnapPoint, defaultSnapPoint, onActiveSnapPointChange,
  direction = "bottom", sizeMode = "adaptive", size, offset = 0, snapPoints, snapBehavior = "staged", closeThreshold = 0.5, velocityThreshold = 0.5,
  indicator = direction === "bottom" || direction === "top" ? "inside" : "hidden", headerVariant = direction === "bottom" || direction === "top" ? "plain" : "bordered",
  dragHandleOnly = false, stretch = true, modal = true, dismissible = true,
}: DrawerProps);
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export type DrawerTriggerProps = ModalTriggerProps;
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export type DrawerCloseProps = ModalTriggerProps;
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export interface DrawerContentProps extends Omit<ViewProps, "role" | "ref" | "style"> {
  /** Spoken name of the handle that moves between snap points. */
  handleLabel?: string;
  /** Spoken name of the handle when all it can do is close. */
  closeLabel?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export function DrawerContent(props: DrawerContentProps);
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export interface DrawerHeaderProps extends ViewProps {
  /** `bordered` adds a line below. A plain header gets one while content scrolls under it. */
  variant?: DrawerHeaderVariant;
}
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export function DrawerHeader({ variant, style, children, ...props }: DrawerHeaderProps);
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export type DrawerTitleProps = HeadingProps;
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export function DrawerTitle(props: DrawerTitleProps);
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export type DrawerDescriptionProps = TextProps;
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export function DrawerDescription(props: DrawerDescriptionProps);
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export interface DrawerBodyProps extends Omit<ScrollViewProps, "onScroll" | "ref"> {}
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export function DrawerBody({ contentContainerStyle, children, ...props }: DrawerBodyProps);
```

Source: `native/packages/native-drawer/src/Drawer.tsx`

```tsx
export function DrawerFooter({ style, children, ...props }: ViewProps);
```

Source: `native/packages/native-drawer/src/settle.ts`

```tsx
export type DrawerSnapBehavior = "staged" | "closest";
```

Source: `native/packages/native-drawer/src/settle.ts`

```tsx
export interface SettleInput {
  /** Visible length now, in points. */
  size: number;
  /** Snap it was picked up from. */
  start: number;
  /** Points per millisecond, positive while opening. */
  velocity: number;
  /** Visible lengths, smallest first. */
  snaps: readonly number[];
  behavior: DrawerSnapBehavior;
  closeThreshold: number;
  velocityThreshold: number;
  dismissible: boolean;
}
```

Source: `native/packages/native-drawer/src/settle.ts`

```tsx
export function pickSnap({ size, start, velocity, snaps, behavior, closeThreshold, velocityThreshold, dismissible }: SettleInput): number;
```

Source: `native/packages/native-drawer/src/settle.ts`

```tsx
export function resolveSnaps(points: readonly number[] | undefined, full: number): Array<{ value: number; size: number }>;
```

Source: `native/packages/native-drawer/src/webDrag.ts`

```tsx
export function useBrowserDrag(node: ViewRef | null, active: boolean, takes: (dx: number, dy: number) => boolean, dragged: () => boolean);
```

## Source files

- `native/packages/native-drawer/src/Drawer.tokens.ts`
- `native/packages/native-drawer/src/Drawer.tsx`
- `native/packages/native-drawer/src/index.ts`
- `native/packages/native-drawer/src/settle.ts`
- `native/packages/native-drawer/src/webDrag.ts`
- `native/packages/native-drawer/package.json`
