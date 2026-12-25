import { createContext, useContext, type ComponentType, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useContentStyle, useDirection, useTheme, type Intent, type Theme } from "@virtari-packages/native-core";

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl" | number;
export type IconColor = "current" | "default" | "muted" | "subtle" | "disabled" | Intent;
/** Any icon from `@tabler/icons-react-native` (MIT, see THIRD_PARTY_NOTICES.md), or your own SVG with the same props. */
export type IconComponent = ComponentType<{ size?: number | string; color?: string; stroke?: number | string; strokeWidth?: number | string }>;

const SIZES: Record<Exclude<IconSize, number>, number> = { xs: 12, sm: 16, md: 20, lg: 24, xl: 32 };

export interface IconDefaults {
  size?: IconSize;
  color?: IconColor;
  stroke?: number;
}
export const IconContext = createContext<IconDefaults>({});
export const useIconDefaults = () => useContext(IconContext);
export function IconProvider({ children, size, color, stroke }: IconDefaults & { children?: ReactNode }) {
  return <IconContext.Provider value={{ size, color, stroke }}>{children}</IconContext.Provider>;
}

export interface IconProps {
  icon: IconComponent;
  /** Only for an icon that stands alone. A control, such as a button, a tab or a chip, sizes its own icons and ignores this. */
  size?: IconSize;
  /** Inside a control it follows the label. */
  color?: IconColor;
  stroke?: number;
  /** Says what the icon means. Without it the icon is hidden from screen readers. */
  label?: string;
  /** Mirrors in right-to-left. For arrows and chevrons that point along the reading direction. */
  directional?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function ink({ color }: Theme, name: IconColor | undefined, inherited: string | undefined): string {
  switch (name) {
    case undefined:
    case "current": return inherited ?? color.icon;
    case "default": return color.icon;
    case "muted": return color.iconMuted;
    case "subtle": return color.iconSubtle;
    case "disabled": return color.iconDisabled;
    default: return color[`${name}Text`];
  }
}

export function Icon({ icon: Glyph, size, color, stroke, label, directional = false, style, testID }: IconProps) {
  const theme = useTheme();
  const defaults = useIconDefaults();
  const content = useContentStyle();
  const chosen = (content.ownsIcons ? content.iconSize : undefined) ?? size ?? defaults.size ?? content.iconSize ?? "md";
  const mirrored = useDirection() === "rtl" && directional;
  const px = typeof chosen === "number" ? chosen : SIZES[chosen];
  return (
    <View
      testID={testID}
      accessible={label ? true : undefined}
      accessibilityRole={label ? "image" : undefined}
      accessibilityLabel={label}
      aria-hidden={label ? undefined : true}
      importantForAccessibility={label ? "yes" : "no-hide-descendants"}
      style={[{ width: px, height: px, flexShrink: 0 }, mirrored ? { transform: [{ scaleX: -1 }] } : null, style]}
    >
      <Glyph size={px} color={ink(theme, color ?? defaults.color, content.color)} strokeWidth={stroke ?? defaults.stroke ?? (content.ownsIcons ? 1.75 : 1.5)} />
    </View>
  );
}
