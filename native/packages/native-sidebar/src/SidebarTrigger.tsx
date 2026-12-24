import { useContext, type ReactNode } from "react";
import { Platform } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import IconChevronLeft from "@tabler/icons-react-native/IconChevronLeft";
import IconMenu2 from "@tabler/icons-react-native/IconMenu2";
import IconX from "@tabler/icons-react-native/IconX";
import { ContentStyleContext, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { mergeRefs, springTo } from "@virtari-packages/native-utils";
import { DrawerContext, useSidebarOptional } from "./context";

export interface SidebarTriggerProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "asChild"> {
  /** One name in every state, because "expanded" is announced with it. Default "Sidebar". */
  accessibilityLabel?: string;
  /** Your own icon, in place of the menu, cross or arrow. */
  children?: ReactNode;
}

/** Opens the drawer or folds the column, whichever is there. Disabled where there is no sidebar. */
export function SidebarTrigger({ accessibilityLabel = "Sidebar", children, onPress, disabled, style, ref, ...props }: SidebarTriggerProps) {
  const theme = useTheme();
  const sidebar = useSidebarOptional();
  const drawer = useContext(DrawerContext);
  const docked = sidebar?.presentation === "docked";
  const expanded = docked ? !sidebar.collapsed : sidebar?.open ?? false;
  const inert = disabled || !sidebar || (docked && !sidebar.collapsible);
  // The one on the page gets focus back. The one inside the drawer is gone by then.
  const outside = !expanded || docked;
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      ref={drawer && outside ? mergeRefs(drawer.triggerRef, ref) : ref}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ expanded }}
      {...(Platform.OS === "web" ? { "aria-expanded": expanded } : null)}
      disabled={inert}
      scale="icon"
      radius={theme.radius.action}
      onPress={(event) => {
        onPress?.(event);
        if (!event?.defaultPrevented) sidebar?.toggle();
      }}
      style={(state) => [
        {
          width: theme.size.md, height: theme.size.md, flexShrink: 0, alignItems: "center", justifyContent: "center",
          backgroundColor: state.pressed || state.hovered ? theme.color.active : "transparent", opacity: inert ? theme.opacity.disabled : 1,
        },
        typeof style === "function" ? style(state) : style,
      ]}
    >
      <ContentStyleContext.Provider value={{ color: theme.color.icon, iconSize: 20 }}>
        {children ?? (docked ? <Arrow back={(sidebar.side === "start") === expanded} /> : <Icon icon={expanded ? IconX : IconMenu2} />)}
      </ContentStyleContext.Provider>
    </Pressable>
  );
}

/** Points where the column will go. */
function Arrow({ back }: { back: boolean }) {
  const reduced = useReducedMotion();
  const left = back !== (useDirection() === "rtl");
  const turn = useDerivedValue(() => springTo(left ? 0 : 180, "settle", reduced));
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return <Animated.View style={style}><Icon icon={IconChevronLeft} /></Animated.View>;
}
