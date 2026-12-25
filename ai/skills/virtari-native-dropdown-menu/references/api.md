# @virtari-packages/native-dropdown-menu API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `DropdownMenu` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuTrigger` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuContent` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuItem` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuCheckboxItem` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuRadioGroup` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuRadioItem` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuSeparator` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuLabel` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuGroup` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuSub` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuSubTrigger` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuSubContent` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuTriggerProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuContentProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuItemProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuCheckboxItemProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuRadioGroupProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuRadioItemProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuSeparatorProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuLabelProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuGroupProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuSubTriggerProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `DropdownMenuSubContentProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `MenuCheck` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `MenuLabel` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `MenuPanel` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `MenuRow` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `MenuSeparator` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `MenuPanelProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `MenuRowProps` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `useMenuTrack` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `MenuTrack` (type) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `FIELD_MENU_ENTER` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.
- `menuMetrics` (export) from `@virtari-packages/native-dropdown-menu`; source: `native/packages/native-dropdown-menu/src/index.ts`.

## Source type declarations

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenu({ open: given, defaultOpen = false, onOpenChange, children }: DropdownMenuProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuTriggerProps extends Omit<PressableProps, "children"> {
  children?: ReactNode;
}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuTrigger({ asChild = false, children, onPress, accessibilityState, disabled, ref, ...props }: DropdownMenuTriggerProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuContentProps extends Pick<MenuPanelProps, "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding" | "accessibilityLabel" | "style"> {
  children?: ReactNode;
}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuContent({ sideOffset = 4, children, ...props }: DropdownMenuContentProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuItemProps extends Omit<MenuRowProps, "onChoose" | "onDwell" | "danger" | "chosen" | "end"> {
  onSelect?: () => void;
  /** `danger` for deleting and other actions that are hard to undo. Say so in the words too. */
  color?: "default" | "danger";
  /** Keep the menu open, for settings that are often changed together. Default true. */
  closeOnSelect?: boolean;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuItem({ onSelect, color = "default", closeOnSelect = true, leftSection, rightSection, children, ...props }: DropdownMenuItemProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuCheckboxItemProps extends Omit<DropdownMenuItemProps, "rightSection"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuCheckboxItem({ checked = false, onCheckedChange, onSelect, color = "default", closeOnSelect = true, leftSection, children, ...props }: DropdownMenuCheckboxItemProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuRadioGroupProps extends ViewProps {
  value?: string;
  onValueChange?: (value: string) => void;
}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuRadioGroup({ value, onValueChange, ...props }: DropdownMenuRadioGroupProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuRadioItemProps extends Omit<DropdownMenuItemProps, "rightSection"> {
  value: string;
}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuRadioItem({ value, onSelect, color = "default", closeOnSelect = true, leftSection, children, ...props }: DropdownMenuRadioItemProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuSub({ open: given, defaultOpen = false, onOpenChange, children }: DropdownMenuProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuSubTriggerProps extends Omit<MenuRowProps, "onChoose" | "onDwell" | "danger" | "chosen" | "end"> {
  leftSection?: ReactNode;
}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuSubTrigger({ leftSection, children, ...props }: DropdownMenuSubTriggerProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuSubContentProps extends Pick<ViewProps, "style" | "children"> {}
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuSubContent({ style, children }: DropdownMenuSubContentProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export interface DropdownMenuGroupProps extends ViewProps { ref?: Ref<ViewRef> }
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export function DropdownMenuGroup(props: DropdownMenuGroupProps);
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export type DropdownMenuSeparatorProps = ViewProps;
```

Source: `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`

```tsx
export type DropdownMenuLabelProps = ViewProps;
```

Source: `native/packages/native-dropdown-menu/src/Menu.tsx`

```tsx
export interface MenuPanelProps extends Pick<AnchorOptions, "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding" | "matchWidth"> {
  open: boolean;
  onDismiss: () => void;
  track: MenuTrack;
  triggerRef: { current: ViewRef | null };
  enter?: { across: number; along: number };
  role?: "menu" | "listbox";
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Contexts of the component it belongs to do not cross the portal by themselves. */
  children: ReactNode;
}
```

Source: `native/packages/native-dropdown-menu/src/Menu.tsx`

```tsx
export function MenuPanel({ open, onDismiss, track, triggerRef, enter = MENU_ENTER, role = "menu", accessibilityLabel, style, children, ...placement }: MenuPanelProps);
```

Source: `native/packages/native-dropdown-menu/src/Menu.tsx`

```tsx
export interface MenuRowProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild" | "onPress" | "disabled"> {
  onChoose: () => void;
  /** Runs when a held finger rests here. For rows that open something. */
  onDwell?: () => void;
  disabled?: boolean;
  danger?: boolean;
  /** The row is the choice that was made. A glass mode gives its words the primary color, next to the check. */
  chosen?: boolean;
  /** At the end: a check, a chevron or a hint. */
  end?: ReactNode;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
```

Source: `native/packages/native-dropdown-menu/src/Menu.tsx`

```tsx
export function MenuRow({ onChoose, onDwell, disabled = false, danger = false, chosen = false, end, style, children, onPressIn, onPressOut, onHoverIn, onHoverOut, ref, ...props }: MenuRowProps);
```

Source: `native/packages/native-dropdown-menu/src/Menu.tsx`

```tsx
export function MenuLabel({ children, style, ...props }: ViewProps);
```

Source: `native/packages/native-dropdown-menu/src/Menu.tsx`

```tsx
export function MenuSeparator({ style, ...props }: ViewProps);
```

Source: `native/packages/native-dropdown-menu/src/Menu.tsx`

```tsx
export function MenuCheck({ checked, icon = IconCheck }: { checked: boolean; icon?: IconComponent });
```

Source: `native/packages/native-dropdown-menu/src/track.ts`

```tsx
export interface MenuTrack {
  /** The row under the finger, or the one pressed, hovered or focused. */
  active: SharedValue<RowBox | null>;
  held: SharedValue<string | null>;
  finger: SharedValue<{ x: number; y: number } | null>;
  /** The visible panel in window coordinates. */
  panel: SharedValue<{ x: number; y: number; w: number; h: number } | null>;
  scroll: SharedValue<number>;
  content: { current: ViewRef | null };
  register: (id: string, row: Row) => () => void;
  measure: () => void;
  /** True while a slide is ending, when browsers still report a press. */
  sliding: { current: boolean };
  begin: () => void;
  release: (id: string | null) => void;
  /** For the trigger: hold to open, then slide. */
  hold: ReturnType<typeof usePanGesture>;
}
```

Source: `native/packages/native-dropdown-menu/src/track.ts`

```tsx
export function useMenuTrackContext();
```

Source: `native/packages/native-dropdown-menu/src/track.ts`

```tsx
export function useMenuTrack({ open, onOpen, disabled = false }: { open: boolean; onOpen: () => void; disabled?: boolean }): MenuTrack;
```

## Source files

- `native/packages/native-dropdown-menu/src/DropdownMenu.tokens.ts`
- `native/packages/native-dropdown-menu/src/DropdownMenu.tsx`
- `native/packages/native-dropdown-menu/src/index.ts`
- `native/packages/native-dropdown-menu/src/Menu.tsx`
- `native/packages/native-dropdown-menu/src/track.ts`
- `native/packages/native-dropdown-menu/package.json`
