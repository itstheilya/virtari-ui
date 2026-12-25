import { useContext, useMemo, type ReactNode, type Ref } from "react";
import { ScrollView, View, type ViewProps } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { NAV_SIZES, type NavOrientation, type NavSize, type NavSubmenuMode, type NavVariant } from "./Nav.tokens";
import { NavContext, NavHostContext, type NavContextValue } from "./context";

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

/** A navigation landmark. It knows no router: items take `onPress`, or an `href` that goes to `onNavigate`. */
export function Nav({
  orientation = "vertical", submenu, variant = "ghost", size = "md", currentPath, matchStrategy = "exact", onNavigate,
  collapsed: ownCollapsed, tree = false, style, children, ref, ...props
}: NavProps) {
  const theme = useTheme();
  const host = useContext(NavHostContext);
  const collapsed = orientation === "vertical" && (ownCollapsed ?? host?.collapsed ?? false);
  const horizontal = orientation === "horizontal";
  // A line belongs on the bottom edge of the bar the navigation is in, so the items take the bar's full height.
  const lined = horizontal && (variant === "underline" || variant === "reveal" || variant === "tab");
  const submenuMode = submenu ?? (horizontal ? "popover" : "inline");
  const value = useMemo<NavContextValue>(
    () => ({ orientation, submenuMode, variant, size, currentPath, matchStrategy, collapsed, tree, onNavigate }),
    [orientation, submenuMode, variant, size, currentPath, matchStrategy, collapsed, tree, onNavigate],
  );
  return (
    <NavContext.Provider value={value}>
      <View
        {...props}
        ref={ref}
        role="navigation"
        style={[
          horizontal ? { flexDirection: "row", flexShrink: 1, alignSelf: lined ? "stretch" : undefined } : { gap: theme.spacing.gapSection },
          collapsed && host?.collapsed === undefined ? { width: theme.size[NAV_SIZES[size].height] } : null,
          style,
        ]}
      >
        {horizontal ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            // Room for the focus ring and shadow, which a scroller cuts off.
            style={{ flexShrink: 1, flexGrow: 0, margin: -theme.space[1] }}
            contentContainerStyle={{ alignItems: lined ? "stretch" : "center", gap: theme.space[1], padding: theme.space[1] }}
          >
            {children}
          </ScrollView>
        ) : children}
      </View>
    </NavContext.Provider>
  );
}
