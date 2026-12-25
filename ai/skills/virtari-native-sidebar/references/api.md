# @virtari-packages/native-sidebar API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Sidebar` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarMode` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarProps` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarProvider` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarProviderProps` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `useSidebar` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `useSidebarOptional` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarContextValue` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarPresentation` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarSide` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarBody` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarFooter` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarHeader` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarSeparator` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarBodyProps` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarFooterProps` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarHeaderProps` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarSeparatorProps` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarTrigger` (export) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarTriggerProps` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarBackground` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.
- `SidebarSize` (type) from `@virtari-packages/native-sidebar`; source: `native/packages/native-sidebar/src/index.ts`.

## Source type declarations

Source: `native/packages/native-sidebar/src/context.ts`

```tsx
export type SidebarSide = "start" | "end";
```

Source: `native/packages/native-sidebar/src/context.ts`

```tsx
export type SidebarPresentation = "docked" | "drawer";
```

Source: `native/packages/native-sidebar/src/context.ts`

```tsx
export interface SidebarContextValue {
  presentation: SidebarPresentation;
  /** The docked column is a rail of icons. Always false in a drawer. */
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
  collapsible: boolean;
  /** The drawer is out. Always false when docked. */
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Opens or closes the drawer, or collapses and expands the column. */
  toggle: () => void;
  side: SidebarSide;
}
```

Source: `native/packages/native-sidebar/src/context.ts`

```tsx
export function useSidebar(): SidebarContextValue;
```

Source: `native/packages/native-sidebar/src/context.ts`

```tsx
export interface DrawerMotion {
  /** 0 off the screen, 1 out, a little over 1 while it is pulled. */
  position: SharedValue<number>;
  /** Only fades when motion is reduced. */
  alpha: SharedValue<number>;
  width: SharedValue<number>;
  /** 1 when it comes in from the physical left, -1 from the right. */
  from: 1 | -1;
  mounted: boolean;
  /** Mounts it for a finger that starts pulling. */
  grab: () => void;
  /** Comes to rest where the finger threw it. */
  release: (open: boolean, velocity: number) => void;
  setSide: (side: SidebarSide) => void;
  triggerRef: { current: ViewRef | null };
}
```

Source: `native/packages/native-sidebar/src/Sidebar.tokens.ts`

```tsx
export type SidebarSize = "sm" | "md" | "lg" | "xl";
```

Source: `native/packages/native-sidebar/src/Sidebar.tokens.ts`

```tsx
export type SidebarBackground = "none" | "surface" | "subtle" | "muted";
```

Source: `native/packages/native-sidebar/src/Sidebar.tsx`

```tsx
export type SidebarMode = "full-height" | "below-header";
```

Source: `native/packages/native-sidebar/src/Sidebar.tsx`

```tsx
export interface SidebarProps extends Omit<ViewProps, "ref" | "role">, SidebarStateProps {
  /** Names the landmark and the drawer. Default "Sidebar". */
  accessibilityLabel?: string;
  /** `full-height` keeps clear of the status bar, `below-header` leaves that to the header above. */
  mode?: SidebarMode;
  side?: SidebarSide;
  size?: SidebarSize;
  /** Exact width of the full column and the drawer. Wins over `size`. */
  width?: number;
  /** Width as a rail. */
  railWidth?: number;
  /** Fill of the docked column. A drawer is always an overlay surface. */
  background?: SidebarBackground;
  /** Line between the docked column and the page. Default true. */
  bordered?: boolean;
  /** Drag the inner edge of the docked column to collapse and expand it. Default true. */
  draggable?: boolean;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-sidebar/src/Sidebar.tsx`

```tsx
export function Sidebar(props: SidebarProps);
```

Source: `native/packages/native-sidebar/src/SidebarParts.tsx`

```tsx
export interface SidebarHeaderProps extends ViewProps { ref?: Ref<ViewRef>; children?: ReactNode }
```

Source: `native/packages/native-sidebar/src/SidebarParts.tsx`

```tsx
export function SidebarHeader({ style, ...props }: SidebarHeaderProps);
```

Source: `native/packages/native-sidebar/src/SidebarParts.tsx`

```tsx
export interface SidebarBodyProps extends Omit<ScrollViewProps, "horizontal"> { children?: ReactNode }
```

Source: `native/packages/native-sidebar/src/SidebarParts.tsx`

```tsx
export function SidebarBody({ style, children, ...props }: SidebarBodyProps);
```

Source: `native/packages/native-sidebar/src/SidebarParts.tsx`

```tsx
export interface SidebarFooterProps extends ViewProps { ref?: Ref<ViewRef>; children?: ReactNode }
```

Source: `native/packages/native-sidebar/src/SidebarParts.tsx`

```tsx
export function SidebarFooter({ style, ...props }: SidebarFooterProps);
```

Source: `native/packages/native-sidebar/src/SidebarParts.tsx`

```tsx
export interface SidebarSeparatorProps extends Omit<ViewProps, "role"> { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-sidebar/src/SidebarParts.tsx`

```tsx
export function SidebarSeparator({ style, ...props }: SidebarSeparatorProps);
```

Source: `native/packages/native-sidebar/src/SidebarProvider.tsx`

```tsx
export interface SidebarStateProps {
  /** `auto` follows the window: a drawer under 600 points wide, a rail from there, the full column from 840. */
  presentation?: "auto" | SidebarPresentation;
  /** Rail or full column, when docked. Uncontrolled, a medium window starts as a rail and a wide one as `defaultCollapsed`. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Whether the docked column can become a rail. Default true. */
  collapsible?: boolean;
  /** Whether the drawer is out, when it is a drawer. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}
```

Source: `native/packages/native-sidebar/src/SidebarProvider.tsx`

```tsx
export function useSidebarState({ presentation: wanted = "auto", collapsed, defaultCollapsed = false, onCollapsedChange, collapsible = true, open, defaultOpen = false, onOpenChange }: SidebarStateProps);
```

Source: `native/packages/native-sidebar/src/SidebarProvider.tsx`

```tsx
export interface SidebarProviderProps extends SidebarStateProps {
  /** Strip along the screen edge that a finger can pull the drawer from. 0 turns it off. Default 32. */
  edgeWidth?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
```

Source: `native/packages/native-sidebar/src/SidebarProvider.tsx`

```tsx
export function SidebarProvider({ edgeWidth = 32, style, children, ...props }: SidebarProviderProps);
```

Source: `native/packages/native-sidebar/src/SidebarTrigger.tsx`

```tsx
export interface SidebarTriggerProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "asChild"> {
  /** One name in every state, because "expanded" is announced with it. Default "Sidebar". */
  accessibilityLabel?: string;
  /** Your own icon, in place of the menu, cross or arrow. */
  children?: ReactNode;
}
```

Source: `native/packages/native-sidebar/src/SidebarTrigger.tsx`

```tsx
export function SidebarTrigger({ accessibilityLabel = "Sidebar", children, onPress, disabled, style, ref, ...props }: SidebarTriggerProps);
```

Source: `native/packages/native-sidebar/src/usePull.ts`

```tsx
export function usePull({ position, width, from, grab, release }: DrawerMotion, { enabled = true, edge = 0, page }: { enabled?: boolean; edge?: number; page?: SharedValue<number> });
```

## Source files

- `native/packages/native-sidebar/src/context.ts`
- `native/packages/native-sidebar/src/index.ts`
- `native/packages/native-sidebar/src/Sidebar.tokens.ts`
- `native/packages/native-sidebar/src/Sidebar.tsx`
- `native/packages/native-sidebar/src/SidebarParts.tsx`
- `native/packages/native-sidebar/src/SidebarProvider.tsx`
- `native/packages/native-sidebar/src/SidebarTrigger.tsx`
- `native/packages/native-sidebar/src/usePull.ts`
- `native/packages/native-sidebar/package.json`
