# @virtari-packages/native-bottom-nav API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `BottomNav` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavItem` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavBadge` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavFab` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `useBottomNavLayout` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavProps` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavItemProps` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavBadgeProps` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavFabProps` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavPosition` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `bottomNavPaint` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavFabColor` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavSize` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavVariant` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavContext` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `useBottomNav` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavContextValue` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavLayout` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `BottomNavMatchStrategy` (type) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.
- `useAutoHide` (export) from `@virtari-packages/native-bottom-nav`; source: `native/packages/native-bottom-nav/src/index.ts`.

## Source type declarations

Source: `native/packages/native-bottom-nav/src/BottomNav.tokens.ts`

```tsx
export type BottomNavVariant = "material" | "ios" | "floating" | "underline";
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tokens.ts`

```tsx
export type BottomNavSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tokens.ts`

```tsx
export type BottomNavFabColor = Extract<Intent, "primary" | "accent" | "success">;
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tokens.ts`

```tsx
export type BottomNavMark = "pill" | "capsule" | "underline" | "none";
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tokens.ts`

```tsx
export function bottomNavPaint(theme: Theme, variant: BottomNavVariant, glassy = false, cap = Number.POSITIVE_INFINITY);
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tokens.ts`

```tsx
export type BottomNavPaint = ReturnType<typeof bottomNavPaint>;
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tokens.ts`

```tsx
export function fabPaint(theme: Theme, color: BottomNavFabColor, pressed: boolean);
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export type BottomNavPosition = "fixed" | "static";
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export function useBottomNavLayout(layout: "auto" | BottomNavLayout = "auto"): BottomNavLayout;
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export interface BottomNavProps extends Omit<ViewProps, "ref" | "role"> {
  variant?: BottomNavVariant;
  /** Default `auto`, which follows the window: see `useBottomNavLayout`. `bar` keeps it along the bottom everywhere. */
  layout?: "auto" | BottomNavLayout;
  /** Every size keeps a 44 point target. */
  size?: BottomNavSize;
  /** `fixed` pins the bar to the bottom of its parent, or a rail to its start edge. `static` leaves it in the layout. */
  position?: BottomNavPosition;
  /** The current route. An item whose `href` matches is the active one. */
  currentPath?: string;
  matchStrategy?: BottomNavMatchStrategy;
  /** Keeps the items above the home indicator. Default true. */
  safeArea?: boolean;
  /** The mark slides between items. `material`, `floating` and `underline` have one. */
  animatedIndicator?: boolean;
  /** The mark can be picked up and dropped on another item, which presses it. Default true. */
  draggable?: boolean;
  elevated?: boolean;
  /** Slides the bar out of view. Pair with `useAutoHide`. */
  hidden?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export function BottomNav({
  variant = "material", layout: wanted = "auto", size = "md", position = "fixed", currentPath, matchStrategy = "exact", safeArea = true,
  animatedIndicator = true, draggable = true, elevated = false, hidden = false, accessibilityLabel = "Bottom navigation",
  style, children, ref, ...props
}: BottomNavProps);
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export interface BottomNavItemProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild" | "onPress"> {
  /** Also runs, without an event, when the mark is dragged onto this item and let go. */
  onPress?: (event?: GestureResponderEvent) => void;
  /** The route this item stands for. It is only compared with `currentPath`; navigate in `onPress`. */
  href?: string;
  icon: ReactNode;
  label?: string;
  /** `true` is a dot, a number is a count, anything else is drawn as given. */
  badge?: ReactNode | number | boolean;
  /** What a count means, added to the item's spoken name. Default `{count} unread`. */
  badgeLabel?: string;
  /** Wins over the `currentPath` match. */
  active?: boolean;
}
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export function BottomNavItem({
  href, icon, label, badge, badgeLabel, active: ownActive, disabled = false, onPress, onLayout, accessibilityLabel, accessibilityState, style, ...props
}: BottomNavItemProps);
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export interface BottomNavBadgeProps extends Omit<ViewProps, "ref"> {
  dot?: boolean;
  count?: number;
  /** Counts above it read `99+`. */
  max?: number;
  children?: ReactNode;
}
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export function BottomNavBadge({ dot = false, count, max = 99, style, children, ...props }: BottomNavBadgeProps);
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export interface BottomNavFabProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "asChild"> {
  icon: ReactNode;
  /** The spoken name. */
  label: string;
  color?: BottomNavFabColor;
}
```

Source: `native/packages/native-bottom-nav/src/BottomNav.tsx`

```tsx
export function BottomNavFab({ icon, label, color = "primary", style, ...props }: BottomNavFabProps);
```

Source: `native/packages/native-bottom-nav/src/context.ts`

```tsx
export type BottomNavMatchStrategy = "exact" | "startsWith";
```

Source: `native/packages/native-bottom-nav/src/context.ts`

```tsx
export type BottomNavLayout = "bar" | "rail" | "compact";
```

Source: `native/packages/native-bottom-nav/src/context.ts`

```tsx
export interface BottomNavContextValue {
  variant: BottomNavVariant;
  layout: BottomNavLayout;
  size: BottomNavSize;
  currentPath?: string;
  matchStrategy: BottomNavMatchStrategy;
  /** Null when the variant has no travelling mark. */
  travel: Travel | null;
  /** The item under the finger while the mark is dragged. */
  hot: string | null;
  /** Each item reports itself, so a drag can press the item it lands on. */
  setItem: (id: string, item: { active: boolean; disabled: boolean; press: () => void } | null) => void;
  /** An item's box in the bar, and the box of its icon inside the item. The mark is placed from both. */
  place: (id: string, part: "item" | "icon", box: LayoutRectangle) => void;
}
```

Source: `native/packages/native-bottom-nav/src/context.ts`

```tsx
export function useBottomNav(): BottomNavContextValue;
```

Source: `native/packages/native-bottom-nav/src/context.ts`

```tsx
export function matchesCurrent(href: string | undefined, currentPath: string | undefined, strategy: BottomNavMatchStrategy): boolean;
```

Source: `native/packages/native-bottom-nav/src/useAutoHide.ts`

```tsx
export function useAutoHide(enabled = true);
```

## Source files

- `native/packages/native-bottom-nav/src/BottomNav.tokens.ts`
- `native/packages/native-bottom-nav/src/BottomNav.tsx`
- `native/packages/native-bottom-nav/src/context.ts`
- `native/packages/native-bottom-nav/src/index.ts`
- `native/packages/native-bottom-nav/src/useAutoHide.ts`
- `native/packages/native-bottom-nav/package.json`
