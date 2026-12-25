import { createContext, useContext, useId, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { View, type ViewProps } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import { controlText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Collapse, Pressable, Slot, type PressableProps } from "@virtari-packages/native-primitives";
import { mergeRefs, springTo, useControllableState, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { MenuCheck, MenuLabel, MenuPanel, MenuRow, MenuSeparator, type MenuPanelProps, type MenuRowProps } from "./Menu";
import { menuMetrics } from "./DropdownMenu.tokens";
import { useMenuTrack, type MenuTrack } from "./track";

interface MenuContextValue { open: boolean; setOpen: (open: boolean) => void; track: MenuTrack; triggerRef: { current: ViewRef | null } }
const MenuContext = createContext<MenuContextValue | null>(null);
const useMenu = () => {
  const menu = useContext(MenuContext);
  if (!menu) throw new Error("Virtari DropdownMenu parts must be inside <DropdownMenu>.");
  return menu;
};

export interface DropdownMenuProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
}

export function DropdownMenu({ open: given, defaultOpen = false, onOpenChange, children }: DropdownMenuProps) {
  const [open, setOpen] = useControllableState({ value: given, defaultValue: defaultOpen, onChange: onOpenChange });
  const triggerRef = useRef<ViewRef | null>(null);
  const track = useMenuTrack({ open, onOpen: () => setOpen(true) });
  const value = useMemo(() => ({ open, setOpen, track, triggerRef }), [open, setOpen, track]);
  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>;
}

export interface DropdownMenuTriggerProps extends Omit<PressableProps, "children"> {
  children?: ReactNode;
}

/** A tap opens the menu. So does holding it, and the same finger can then slide to an item and let go. */
export function DropdownMenuTrigger({ asChild = false, children, onPress, accessibilityState, disabled, ref, ...props }: DropdownMenuTriggerProps) {
  const { open, setOpen, track, triggerRef } = useMenu();
  const press = useEvent(() => { if (!track.sliding.current) setOpen(!open); });
  const shared = {
    ...props,
    ref: mergeRefs(triggerRef, ref),
    accessibilityState: { ...accessibilityState, expanded: open },
    onPress: (event: Parameters<NonNullable<typeof onPress>>[0]) => { onPress?.(event); press(); },
  };
  // A disabled child must not be opened by holding it.
  const off = disabled || (asChild && !!(children as { props?: { disabled?: boolean } } | null)?.props?.disabled);
  const trigger = asChild
    ? <Slot {...shared} {...(disabled ? { disabled } : null)}>{children}</Slot>
    : <Pressable accessibilityRole="button" scale="control" {...shared} disabled={disabled}>{controlText(children)}</Pressable>;
  return off ? <>{trigger}</> : <GestureDetector gesture={track.hold} touchAction="manipulation">{trigger as never}</GestureDetector>;
}

export interface DropdownMenuContentProps extends Pick<MenuPanelProps, "side" | "align" | "sideOffset" | "alignOffset" | "collisionPadding" | "accessibilityLabel" | "style"> {
  children?: ReactNode;
}

export function DropdownMenuContent({ sideOffset = 4, children, ...props }: DropdownMenuContentProps) {
  const menu = useMenu();
  return (
    <MenuPanel {...props} sideOffset={sideOffset} open={menu.open} onDismiss={() => menu.setOpen(false)} track={menu.track} triggerRef={menu.triggerRef}>
      <MenuContext.Provider value={menu}>{children}</MenuContext.Provider>
    </MenuPanel>
  );
}

export interface DropdownMenuItemProps extends Omit<MenuRowProps, "onChoose" | "onDwell" | "danger" | "chosen" | "end"> {
  onSelect?: () => void;
  /** `danger` for deleting and other actions that are hard to undo. Say so in the words too. */
  color?: "default" | "danger";
  /** Keep the menu open, for settings that are often changed together. Default true. */
  closeOnSelect?: boolean;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
}

function useSelect(closeOnSelect: boolean, onSelect: (() => void) | undefined) {
  const { setOpen } = useMenu();
  return () => {
    onSelect?.();
    if (closeOnSelect) setOpen(false);
  };
}

export function DropdownMenuItem({ onSelect, color = "default", closeOnSelect = true, leftSection, rightSection, children, ...props }: DropdownMenuItemProps) {
  const choose = useSelect(closeOnSelect, onSelect);
  return <MenuRow {...props} danger={color === "danger"} onChoose={choose} end={controlText(rightSection)}>{leftSection}{children}</MenuRow>;
}

export interface DropdownMenuCheckboxItemProps extends Omit<DropdownMenuItemProps, "rightSection"> {
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function DropdownMenuCheckboxItem({ checked = false, onCheckedChange, onSelect, color = "default", closeOnSelect = true, leftSection, children, ...props }: DropdownMenuCheckboxItemProps) {
  const choose = useSelect(closeOnSelect, () => { onCheckedChange?.(!checked); onSelect?.(); });
  return (
    <MenuRow accessibilityRole="checkbox" {...props} accessibilityState={{ checked }} chosen={checked} danger={color === "danger"} onChoose={choose} end={<MenuCheck checked={checked} />}>
      {leftSection}{children}
    </MenuRow>
  );
}

const RadioContext = createContext<{ value?: string; onValueChange?: (value: string) => void }>({});
export interface DropdownMenuRadioGroupProps extends ViewProps {
  value?: string;
  onValueChange?: (value: string) => void;
}

export function DropdownMenuRadioGroup({ value, onValueChange, ...props }: DropdownMenuRadioGroupProps) {
  const context = useMemo(() => ({ value, onValueChange }), [value, onValueChange]);
  return <RadioContext.Provider value={context}><View accessibilityRole="radiogroup" {...props} /></RadioContext.Provider>;
}

export interface DropdownMenuRadioItemProps extends Omit<DropdownMenuItemProps, "rightSection"> {
  value: string;
}

export function DropdownMenuRadioItem({ value, onSelect, color = "default", closeOnSelect = true, leftSection, children, ...props }: DropdownMenuRadioItemProps) {
  const group = useContext(RadioContext);
  const checked = group.value === value;
  const choose = useSelect(closeOnSelect, () => { if (!checked) group.onValueChange?.(value); onSelect?.(); });
  return (
    <MenuRow accessibilityRole="radio" {...props} accessibilityState={{ checked }} chosen={checked} danger={color === "danger"} onChoose={choose} end={<MenuCheck checked={checked} />}>
      {leftSection}{children}
    </MenuRow>
  );
}

const SubContext = createContext<{ open: boolean; setOpen: (open: boolean) => void; id: string } | null>(null);
const useSub = () => {
  const sub = useContext(SubContext);
  if (!sub) throw new Error("Virtari DropdownMenuSubTrigger and SubContent must be inside <DropdownMenuSub>.");
  return sub;
};

/** A second level. It unfolds inside the menu, because a phone has no room beside it. */
export function DropdownMenuSub({ open: given, defaultOpen = false, onOpenChange, children }: DropdownMenuProps) {
  const [open, setOpen] = useControllableState({ value: given, defaultValue: defaultOpen, onChange: onOpenChange });
  const id = useId();
  const value = useMemo(() => ({ open, setOpen, id }), [open, setOpen, id]);
  return <SubContext.Provider value={value}>{children}</SubContext.Provider>;
}

export interface DropdownMenuSubTriggerProps extends Omit<MenuRowProps, "onChoose" | "onDwell" | "danger" | "chosen" | "end"> {
  leftSection?: ReactNode;
}

export function DropdownMenuSubTrigger({ leftSection, children, ...props }: DropdownMenuSubTriggerProps) {
  const { open, setOpen } = useSub();
  const reduced = useReducedMotion();
  // Resting on the row has just opened it, so letting go there must not close it again.
  const [dwelt, setDwelt] = useState(false);
  const turn = useDerivedValue(() => springTo(open ? 180 : 0, "slide", reduced));
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <MenuRow
      {...props}
      accessibilityState={{ expanded: open }}
      onDwell={() => { if (!open) { setOpen(true); setDwelt(true); } }}
      onChoose={() => { if (!dwelt) setOpen(!open); setDwelt(false); }}
      end={<Animated.View style={chevron}><Icon icon={IconChevronDown} size={18} color="muted" /></Animated.View>}
    >
      {leftSection}{children}
    </MenuRow>
  );
}

export interface DropdownMenuSubContentProps extends Pick<ViewProps, "style" | "children"> {}

export function DropdownMenuSubContent({ style, children }: DropdownMenuSubContentProps) {
  const { icon, gap } = menuMetrics(useTheme());
  const { open } = useSub();
  return <Collapse open={open} spring="slide"><View role="group" style={[{ paddingStart: icon + gap }, style]}>{children}</View></Collapse>;
}

export interface DropdownMenuGroupProps extends ViewProps { ref?: Ref<ViewRef> }
export function DropdownMenuGroup(props: DropdownMenuGroupProps) { return <View role="group" {...props} />; }

export const DropdownMenuSeparator = MenuSeparator;
export const DropdownMenuLabel = MenuLabel;
export type DropdownMenuSeparatorProps = ViewProps;
export type DropdownMenuLabelProps = ViewProps;
