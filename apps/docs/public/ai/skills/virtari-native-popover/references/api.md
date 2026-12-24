# @virtari-packages/native-popover API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Popover` (export) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverTrigger` (export) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverContent` (export) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverClose` (export) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverAnchor` (export) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverProps` (type) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverTriggerProps` (type) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverContentProps` (type) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverCloseProps` (type) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverAnchorProps` (type) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.
- `PopoverSize` (type) from `@virtari-packages/native-popover`; source: `native/packages/native-popover/src/index.ts`.

## Source type declarations

Source: `native/packages/native-popover/src/Popover.tokens.ts`

```tsx
export type PopoverSize = "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-popover/src/Popover.tokens.ts`

```tsx
export function popoverMetrics({ layout, space }: Theme, size: PopoverSize);
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keeps screen readers and the Tab key inside while it is open. Turn it off for suggestions under a field that keeps focus. */
  modal?: boolean;
  children?: ReactNode;
}
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export function Popover({ open: controlled, defaultOpen = false, onOpenChange, modal = true, children }: PopoverProps);
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export interface PopoverTriggerProps extends Omit<PressableProps, "children"> {
  children?: ReactNode;
}
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export type PopoverCloseProps = PopoverTriggerProps;
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export function PopoverTrigger({ onPress, ref, accessibilityState, ...props }: PopoverTriggerProps);
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export function PopoverClose({ onPress, ...props }: PopoverCloseProps);
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export interface PopoverAnchorProps extends ViewProps {
  asChild?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export function PopoverAnchor({ asChild = false, ref, children, ...props }: PopoverAnchorProps);
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export interface PopoverContentProps extends Omit<ViewProps, "ref" | "style"> {
  /** Widest it may grow: sm 256, md 320, lg 384, xl 512, and never wider than the screen. */
  size?: PopoverSize;
  /** Preferred side. It flips when there is no room. */
  side?: AnchorSide;
  align?: AnchorAlign;
  sideOffset?: number;
  alignOffset?: number;
  /** Space kept to the screen edge. */
  collisionPadding?: number;
  /** At least as wide as the trigger. */
  matchWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Inside the scroll area. Set `padding: 0` for content that runs to the edge. */
  contentStyle?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-popover/src/Popover.tsx`

```tsx
export function PopoverContent({ size = "md", side = "bottom", align = "center", sideOffset = 4, alignOffset, collisionPadding, matchWidth, style, contentStyle, children, ref, ...props }: PopoverContentProps);
```

## Source files

- `native/packages/native-popover/src/index.ts`
- `native/packages/native-popover/src/Popover.tokens.ts`
- `native/packages/native-popover/src/Popover.tsx`
- `native/packages/native-popover/package.json`
