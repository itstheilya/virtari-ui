# @virtari-packages/native-nav API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Nav` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavList` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavGroup` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavSeparator` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavListProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavGroupProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavSeparatorProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavItem` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavLink` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavTrigger` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavIcon` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavLabel` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavBadge` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavChevron` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavItemProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavLinkProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavTriggerProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavIconProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavLabelProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavBadgeProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavSubmenu` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavMega` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavMegaSection` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavSubmenuProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavMegaProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavMegaSectionProps` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavHostContext` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `isActivePath` (export) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavContextValue` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavHostContextValue` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavPlacement` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavOrientation` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavSize` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavSubmenuMode` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.
- `NavVariant` (type) from `@virtari-packages/native-nav`; source: `native/packages/native-nav/src/index.ts`.

## Source type declarations

Source: `native/packages/native-nav/src/context.ts`

```tsx
export type NavPlacement = AnchorSide | `${AnchorSide}-${AnchorAlign}`;
```

Source: `native/packages/native-nav/src/context.ts`

```tsx
export interface NavContextValue {
  orientation: NavOrientation;
  submenuMode: NavSubmenuMode;
  variant: NavVariant;
  size: NavSize;
  currentPath?: string;
  matchStrategy: "exact" | "startsWith";
  /** Icons only. */
  collapsed: boolean;
  tree: boolean;
  /** Corner of an item in a floating panel: the panel's corner less its padding. */
  itemRadius?: number;
  onNavigate?: (href: string) => void;
}
```

Source: `native/packages/native-nav/src/context.ts`

```tsx
export interface NavHostContextValue {
  /** Default for `Nav`'s `collapsed`. The host owns the width, so items stay as wide as it is. */
  collapsed?: boolean;
  /** Runs after a link was followed, to close a drawer. */
  onFollow?: () => void;
}
```

Source: `native/packages/native-nav/src/context.ts`

```tsx
export interface NavSubmenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  mode: NavSubmenuMode;
  /** The mode before a rail turned it into a popover. */
  baseMode: NavSubmenuMode;
  placement?: NavPlacement;
  heading?: ReactNode;
  triggerRef: { current: ViewRef | null };
}
```

Source: `native/packages/native-nav/src/context.ts`

```tsx
export function isActivePath(href: string | undefined, currentPath: string | undefined, strategy: "exact" | "startsWith" = "exact"): boolean;
```

Source: `native/packages/native-nav/src/Nav.tokens.ts`

```tsx
export type NavOrientation = "vertical" | "horizontal";
```

Source: `native/packages/native-nav/src/Nav.tokens.ts`

```tsx
export type NavSubmenuMode = "inline" | "popover";
```

Source: `native/packages/native-nav/src/Nav.tokens.ts`

```tsx
export type NavVariant = "ghost" | "filled" | "pill" | "underline" | "reveal" | "outline" | "lift" | "none" | "dot" | "tab";
```

Source: `native/packages/native-nav/src/Nav.tokens.ts`

```tsx
export type NavSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-nav/src/Nav.tokens.ts`

```tsx
export interface NavPaint {
  background: string;
  ink: string;
  icon: string;
  border: string | null;
  shadow?: string;
  radius: number;
  mark: ViewStyle | null;
  /** The block is the primary color itself, so what lies on it needs another. */
  solid?: boolean;
}
```

Source: `native/packages/native-nav/src/Nav.tokens.ts`

```tsx
export function navPaint(theme: Theme, variant: NavVariant, { current, pressed, disabled }: { current: boolean; pressed: boolean; disabled: boolean }, glass = false): NavPaint;
```

Source: `native/packages/native-nav/src/Nav.tsx`

```tsx
export interface NavProps extends Omit<ViewProps, "ref" | "role"> {
  orientation?: NavOrientation;
  /** How submenus open. Default `inline` for vertical, `popover` for horizontal. */
  submenu?: NavSubmenuMode;
  variant?: NavVariant;
  /** `md` is 44 points on touch. */
  size?: NavSize;
  /** Where the app is. The item whose `href` matches is marked as current. */
  currentPath?: string;
  matchStrategy?: "exact" | "startsWith";
  /** Receives the `href` of a pressed item. Hand it to your router: `onNavigate={router.push}`. */
  onNavigate?: (href: string) => void;
  /** Icons only. A `Sidebar` sets it by itself. */
  collapsed?: boolean;
  /** Guide lines beside inline submenus. */
  tree?: boolean;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-nav/src/Nav.tsx`

```tsx
export function Nav({
  orientation = "vertical", submenu, variant = "ghost", size = "md", currentPath, matchStrategy = "exact", onNavigate,
  collapsed: ownCollapsed, tree = false, style, children, ref, ...props
}: NavProps);
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export interface NavIconProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export function NavIcon({ style, children, ref, ...props }: NavIconProps);
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export type NavLabelProps = TextProps;
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export function NavLabel({ children, style, ...props }: NavLabelProps);
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export interface NavBadgeProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export function NavBadge({ style, children, ref, ...props }: NavBadgeProps);
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export function NavChevron();
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export interface NavLinkProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius"> {
  /** Compared with `currentPath`, and handed to the `Nav`'s `onNavigate`. */
  href?: string;
  /** Wins over the comparison. */
  active?: boolean;
  children?: ReactNode;
}
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export function NavLink({ href, active, onPress, ...props }: NavLinkProps);
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export interface NavTriggerProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius"> {
  /** One of the pages inside is the current one. */
  active?: boolean;
  children?: ReactNode;
}
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export function NavTrigger({ active = false, onPress, accessibilityState, ref, ...props }: NavTriggerProps);
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export interface NavItemProps extends Omit<ViewProps, "children" | "ref" | "role"> {
  href?: string;
  onPress?: (event: GestureResponderEvent) => void;
  label?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  /** A `NavSubmenu` or `NavMega`. The item becomes a trigger for it. */
  submenu?: ReactNode;
  /** Defaults to the `Nav`'s `submenu`. A rail always uses popovers. */
  submenuMode?: NavSubmenuMode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Side of the trigger a popover opens on. */
  placement?: NavPlacement;
  /** Title of the popover in a rail. Defaults to `label`. */
  popoverHeading?: ReactNode;
  active?: boolean;
  disabled?: boolean;
  /** Your own `NavLink`, or a `NavTrigger` with a `NavSubmenu`, in place of the props above. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-nav/src/NavItem.tsx`

```tsx
export function NavItem({
  href, onPress, label, icon, badge, submenu, submenuMode, open: ownOpen, defaultOpen = false, onOpenChange, placement, popoverHeading,
  active, disabled, children, ref, accessibilityLabel, ...props
}: NavItemProps);
```

Source: `native/packages/native-nav/src/NavList.tsx`

```tsx
export interface NavListProps extends Omit<ViewProps, "ref" | "role"> {
  /** Defaults to the orientation of the `Nav`. */
  orientation?: NavOrientation;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-nav/src/NavList.tsx`

```tsx
export function NavList({ orientation, style, ref, ...props }: NavListProps);
```

Source: `native/packages/native-nav/src/NavList.tsx`

```tsx
export interface NavGroupProps extends Omit<ViewProps, "ref" | "role"> {
  /** Shown above the list and announced with the group. */
  label: ReactNode;
  /** Announce the label without showing it. */
  hideLabel?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-nav/src/NavList.tsx`

```tsx
export function NavGroup({ label, hideLabel = false, style, children, ref, ...props }: NavGroupProps);
```

Source: `native/packages/native-nav/src/NavList.tsx`

```tsx
export interface NavSeparatorProps extends Omit<ViewProps, "ref" | "role"> {
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-nav/src/NavList.tsx`

```tsx
export function NavSeparator({ style, ref, ...props }: NavSeparatorProps);
```

Source: `native/packages/native-nav/src/NavSubmenu.tsx`

```tsx
export interface NavSubmenuProps extends Omit<ViewProps, "ref"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-nav/src/NavSubmenu.tsx`

```tsx
export function NavSubmenu({ style, children, ref, ...props }: NavSubmenuProps);
```

Source: `native/packages/native-nav/src/NavSubmenu.tsx`

```tsx
export interface NavMegaProps extends Omit<ViewProps, "ref"> {
  /** Columns when there is room for them. A phone shows fewer. Default 3. */
  columns?: number;
  /** `popover` belongs to the trigger, `full-bleed` spans the screen. */
  layout?: "popover" | "full-bleed";
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-nav/src/NavSubmenu.tsx`

```tsx
export function NavMega({ columns = 3, layout = "popover", style, children, ref, ...props }: NavMegaProps);
```

Source: `native/packages/native-nav/src/NavSubmenu.tsx`

```tsx
export interface NavMegaSectionProps extends Omit<ViewProps, "ref" | "role"> {
  heading?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-nav/src/NavSubmenu.tsx`

```tsx
export function NavMegaSection({ heading, style, children, ref, ...props }: NavMegaSectionProps);
```

Source: `native/packages/native-nav/src/useRailFade.ts`

```tsx
export function useRailFade(collapsed: boolean);
```

## Source files

- `native/packages/native-nav/src/context.ts`
- `native/packages/native-nav/src/index.ts`
- `native/packages/native-nav/src/Nav.tokens.ts`
- `native/packages/native-nav/src/Nav.tsx`
- `native/packages/native-nav/src/NavItem.tsx`
- `native/packages/native-nav/src/NavList.tsx`
- `native/packages/native-nav/src/NavSubmenu.tsx`
- `native/packages/native-nav/src/useRailFade.ts`
- `native/packages/native-nav/package.json`
