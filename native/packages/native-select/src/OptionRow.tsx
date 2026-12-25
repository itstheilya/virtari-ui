import { useMemo, type ReactNode, type Ref } from "react";
import { Platform, View, type LayoutChangeEvent, type Role } from "react-native";
import { ContentStyleContext, controlText, useGlassMode, useItemCorner, useTheme, ICON_BESIDE } from "@virtari-packages/native-core";
import { MenuCheck } from "@virtari-packages/native-dropdown-menu";
import { Pressable } from "@virtari-packages/native-primitives";
import { glassInk, type ViewRef } from "@virtari-packages/native-utils";
import { sheetMetrics } from "./Select.tokens";

export interface OptionRowProps {
  selected: boolean;
  /** Tinted, for the row that the keyboard's return key takes. */
  active?: boolean;
  disabled?: boolean;
  accessibilityLabel?: string;
  role?: Role;
  onPress: () => void;
  onLayout?: (event: LayoutChangeEvent) => void;
  /** In place of the check. */
  end?: ReactNode;
  children: ReactNode;
  ref?: Ref<ViewRef>;
}

/** A row in a sheet or a palette. */
export function OptionRow({ selected, active = false, disabled = false, role = "option", end, children, ...props }: OptionRowProps) {
  const theme = useTheme();
  const metrics = sheetMetrics(theme);
  const radius = useItemCorner(metrics.rowInset, theme.radius.navItem);
  // On glass the check alone is a small sign, so the words take the primary color too.
  const tinted = useGlassMode() && selected;
  const content = useMemo(() => ({ color: tinted ? glassInk(theme.color.primaryText, theme.isDark) : theme.color.text, iconSize: ICON_BESIDE.base, text: theme.type("base", "normal", "snug") }), [theme, tinted]);
  const label = useMemo(() => ({ ...content, ownsIcons: true }), [content]);
  return (
    <Pressable
      {...props}
      role={role}
      accessibilityState={{ selected }}
      disabled={disabled}
      ringInset
      radius={radius}
      style={(state) => [
        {
          flexDirection: "row", alignItems: "center", gap: theme.space[3], minHeight: metrics.rowHeight, marginHorizontal: metrics.rowInset,
          paddingHorizontal: metrics.gutter - metrics.rowInset, paddingVertical: theme.space[2],
          backgroundColor: state.pressed || state.hovered ? theme.palette.neutral.a4 : active ? theme.palette.neutral.a3 : "transparent",
        },
        disabled ? { opacity: theme.opacity.disabled } : null,
      ]}
    >
      <ContentStyleContext.Provider value={content}>
        <ContentStyleContext.Provider value={label}><View style={{ flex: 1, flexDirection: "row", alignItems: "center", gap: theme.space[3] }}>{controlText(children, { style: { flexShrink: 1 } })}</View></ContentStyleContext.Provider>
        {end === undefined ? <MenuCheck checked={selected} /> : end}
      </ContentStyleContext.Provider>
    </Pressable>
  );
}

/** Words above a group of rows. */
export function OptionLabel({ children }: { children?: ReactNode }) {
  const theme = useTheme();
  const { gutter } = sheetMetrics(theme);
  const content = useMemo(() => ({ color: theme.color.textMuted, iconSize: 14, text: theme.type("xs", "semibold") }), [theme]);
  return (
    <View accessibilityRole="header" {...(Platform.OS === "web" ? { "aria-level": 4 } : null)} style={{ flexDirection: "row", paddingHorizontal: gutter, paddingTop: theme.space[3], paddingBottom: theme.space[1] }}>
      <ContentStyleContext.Provider value={content}>{controlText(children)}</ContentStyleContext.Provider>
    </View>
  );
}

export function OptionSeparator() {
  const theme = useTheme();
  const { gutter } = sheetMetrics(theme);
  return <View role="separator" style={{ height: 1, marginVertical: theme.space[1], marginHorizontal: gutter, backgroundColor: theme.palette.neutral.a5 }} />;
}

/** A centred line in place of the rows: nothing found, or still loading. */
export function OptionNote({ children, live = false, lead }: { children: ReactNode; live?: boolean; lead?: ReactNode }) {
  const theme = useTheme();
  const content = useMemo(() => ({ color: theme.color.textMuted, iconSize: 18, text: theme.type("sm") }), [theme]);
  return (
    <View accessibilityLiveRegion={live ? "polite" : "none"} style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: theme.space[2], paddingHorizontal: theme.space[4], paddingVertical: theme.space[6] }}>
      <ContentStyleContext.Provider value={content}>{lead}{controlText(children, { style: { textAlign: "center", flexShrink: 1 } })}</ContentStyleContext.Provider>
    </View>
  );
}
