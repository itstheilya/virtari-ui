import { useContext, type ReactNode, type Ref } from "react";
import { ScrollView, View, type ScrollViewProps, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { InsetContext } from "./context";
import { SIDEBAR } from "./Sidebar.tokens";

function useInset() {
  const inset = useContext(InsetContext);
  return useAnimatedStyle(() => {
    const side = inset ? inset.value : SIDEBAR.inset;
    return { paddingLeft: side, paddingRight: side };
  });
}

export interface SidebarHeaderProps extends ViewProps { ref?: Ref<ViewRef>; children?: ReactNode }

/** Brand, workspace switcher, `SidebarTrigger`. In a rail there is room for one 44 point item: check `useSidebar().collapsed`. */
export function SidebarHeader({ style, ...props }: SidebarHeaderProps) {
  const theme = useTheme();
  return <Animated.View {...props} style={[{ flexDirection: "row", alignItems: "center", gap: theme.spacing.clusterGap }, useInset(), style]} />;
}

export interface SidebarBodyProps extends Omit<ScrollViewProps, "horizontal"> { children?: ReactNode }

/** The part that scrolls. */
export function SidebarBody({ style, children, ...props }: SidebarBodyProps) {
  const theme = useTheme();
  const inset = useInset();
  return (
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} {...props} style={[{ flex: 1 }, style]}>
      <Animated.View style={[{ gap: theme.layout.sidebarGap }, inset]}>{children}</Animated.View>
    </ScrollView>
  );
}

export interface SidebarFooterProps extends ViewProps { ref?: Ref<ViewRef>; children?: ReactNode }

/** Stays at the bottom: the user, settings. */
export function SidebarFooter({ style, ...props }: SidebarFooterProps) {
  const theme = useTheme();
  return <Animated.View {...props} style={[{ flexDirection: "row", alignItems: "center", gap: theme.spacing.clusterGap }, useInset(), style]} />;
}

export interface SidebarSeparatorProps extends Omit<ViewProps, "role"> { ref?: Ref<ViewRef> }

/** A line in the gap between two parts. */
export function SidebarSeparator({ style, ...props }: SidebarSeparatorProps) {
  const theme = useTheme();
  const half = -theme.spacing.slotGap / 2;
  return (
    <Animated.View style={[{ marginVertical: half }, useInset()]}>
      <View {...props} role="separator" style={[{ height: 1, backgroundColor: theme.color.borderMuted }, style]} />
    </Animated.View>
  );
}
