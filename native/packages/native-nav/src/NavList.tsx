import type { ReactNode, Ref } from "react";
import { View, type ViewProps } from "react-native";
import Animated from "react-native-reanimated";
import { BaseText, readableText, useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { NAV_PADDING, type NavOrientation } from "./Nav.tokens";
import { useNavContext } from "./context";
import { sectionHeader, useRailFade } from "./useRailFade";

export interface NavListProps extends Omit<ViewProps, "ref" | "role"> {
  /** Defaults to the orientation of the `Nav`. */
  orientation?: NavOrientation;
  ref?: Ref<ViewRef>;
}

export function NavList({ orientation, style, ref, ...props }: NavListProps) {
  const theme = useTheme();
  const inherited = useNavContext().orientation;
  const horizontal = (orientation ?? inherited) === "horizontal";
  return (
    <View
      {...props}
      ref={ref}
      role="list"
      style={[{ gap: theme.space[1] }, horizontal ? { flexDirection: "row", alignItems: "center" } : null, style]}
    />
  );
}

export interface NavGroupProps extends Omit<ViewProps, "ref" | "role"> {
  /** Shown above the list and announced with the group. */
  label: ReactNode;
  /** Announce the label without showing it. */
  hideLabel?: boolean;
  ref?: Ref<ViewRef>;
}

/** A labelled section of a list. In a rail the label gives way to a line, and the icons below stay where they are. */
export function NavGroup({ label, hideLabel = false, style, children, ref, ...props }: NavGroupProps) {
  const theme = useTheme();
  const { collapsed } = useNavContext();
  const { shown, hidden } = useRailFade(collapsed);
  return (
    <View accessibilityLabel={readableText(label)} {...props} ref={ref} role="group" style={[{ gap: theme.space[1] }, style]}>
      {hideLabel ? null : (
        <View style={{ paddingHorizontal: NAV_PADDING, paddingVertical: theme.space[1.5], justifyContent: "center" }}>
          <Animated.View style={[{ alignItems: "flex-start" }, shown]} aria-hidden={collapsed || undefined} importantForAccessibility={collapsed ? "no-hide-descendants" : "auto"}>
            <BaseText {...sectionHeader} numberOfLines={1} style={[theme.type("xs", "semibold"), { color: theme.color.textMuted }]}>{label}</BaseText>
          </Animated.View>
          <Animated.View pointerEvents="none" style={[{ position: "absolute", start: NAV_PADDING, end: NAV_PADDING, height: 1, backgroundColor: theme.color.borderMuted }, hidden]} />
        </View>
      )}
      {children}
    </View>
  );
}

export interface NavSeparatorProps extends Omit<ViewProps, "ref" | "role"> {
  ref?: Ref<ViewRef>;
}

export function NavSeparator({ style, ref, ...props }: NavSeparatorProps) {
  const theme = useTheme();
  return <View {...props} ref={ref} role="separator" style={[{ height: 1, marginVertical: theme.space[2], backgroundColor: theme.color.borderMuted }, style]} />;
}
