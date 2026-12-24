# @virtari-packages/native-tooltip API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Tooltip` (export) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipProvider` (export) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipTrigger` (export) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipContent` (export) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipProps` (type) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipProviderProps` (type) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipTriggerProps` (type) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipContentProps` (type) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipSize` (type) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.
- `TooltipVariant` (type) from `@virtari-packages/native-tooltip`; source: `native/packages/native-tooltip/src/index.ts`.

## Source type declarations

Source: `native/packages/native-tooltip/src/Tooltip.tokens.ts`

```tsx
export type TooltipSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-tooltip/src/Tooltip.tokens.ts`

```tsx
export type TooltipVariant = "default" | "inverted" | "info" | "success" | "warning" | "danger";
```

Source: `native/packages/native-tooltip/src/Tooltip.tokens.ts`

```tsx
export interface TooltipPaint { fill: string; ink: string; border: string; shadow: string }
```

Source: `native/packages/native-tooltip/src/Tooltip.tokens.ts`

```tsx
export function tooltipPaint({ color, shadow, surface }: Theme, variant: TooltipVariant): TooltipPaint;
```

Source: `native/packages/native-tooltip/src/Tooltip.tsx`

```tsx
export interface TooltipProviderProps {
  /** Milliseconds a mouse rests on the trigger first. */
  delayDuration?: number;
  /** Going from one trigger to the next within this time skips the delay. */
  skipDelayDuration?: number;
  /** Milliseconds a finger holds the trigger first. */
  longPressDuration?: number;
  children?: ReactNode;
}
```

Source: `native/packages/native-tooltip/src/Tooltip.tsx`

```tsx
export function TooltipProvider({ delayDuration = 300, skipDelayDuration = 200, longPressDuration = 400, children }: TooltipProviderProps);
```

Source: `native/packages/native-tooltip/src/Tooltip.tsx`

```tsx
export interface TooltipProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Overrides the provider for this one. */
  delayDuration?: number;
  children?: ReactNode;
}
```

Source: `native/packages/native-tooltip/src/Tooltip.tsx`

```tsx
export function Tooltip({ open: controlled, defaultOpen = false, onOpenChange, delayDuration, children }: TooltipProps);
```

Source: `native/packages/native-tooltip/src/Tooltip.tsx`

```tsx
export interface TooltipTriggerProps extends Omit<PressableProps, "children"> {
  children?: ReactNode;
}
```

Source: `native/packages/native-tooltip/src/Tooltip.tsx`

```tsx
export function TooltipTrigger({ asChild = false, children, ref, onLongPress, onPressOut, onHoverIn, onHoverOut, onFocus, onBlur, onPress, accessibilityHint, ...props }: TooltipTriggerProps);
```

Source: `native/packages/native-tooltip/src/Tooltip.tsx`

```tsx
export interface TooltipContentProps extends Omit<ViewProps, "ref" | "style"> {
  size?: TooltipSize;
  /** Color. The words still have to carry the meaning. */
  variant?: TooltipVariant;
  arrow?: boolean;
  side?: AnchorSide;
  align?: AnchorAlign;
  sideOffset?: number;
  collisionPadding?: number;
  /** What screen readers say after the trigger's name. Defaults to the words inside. */
  hint?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-tooltip/src/Tooltip.tsx`

```tsx
export function TooltipContent({
  size = "md", variant = "default", arrow = false, side = "top", align = "center", sideOffset = 6, collisionPadding = 8, hint, style, children, ref, ...props
}: TooltipContentProps);
```

## Source files

- `native/packages/native-tooltip/src/index.ts`
- `native/packages/native-tooltip/src/Tooltip.tokens.ts`
- `native/packages/native-tooltip/src/Tooltip.tsx`
- `native/packages/native-tooltip/package.json`
