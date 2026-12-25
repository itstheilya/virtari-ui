import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import IconChevronLeft from "@tabler/icons-react-native/IconChevronLeft";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import IconChevronUp from "@tabler/icons-react-native/IconChevronUp";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { ARROW_ICON } from "./ScrollArea.tokens";

export interface ScrollAreaArrowProps {
  /** The end it scrolls toward, in reading direction. */
  side: "start" | "end";
  orientation: "vertical" | "horizontal";
  /** Spoken name. */
  label?: string;
  /** Nothing further that way. The button stays reachable, so focus is not lost. */
  disabled?: boolean;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

export function ScrollAreaArrow({ side, orientation, label, disabled = false, onPress, style }: ScrollAreaArrowProps) {
  const theme = useTheme();
  const vertical = orientation === "vertical";
  const start = side === "start";
  const size = theme.size.sm;
  return (
    <Surface role="navigation" radius={size / 2} flat style={[{ width: size, height: size, borderWidth: 1, borderColor: theme.surface.navigation.border ?? (theme.surface.navigation.kind === "liquid" ? "transparent" : theme.color.borderMuted) }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ?? (vertical ? (start ? "Scroll up" : "Scroll down") : start ? "Scroll to start" : "Scroll to end")}
        aria-disabled={disabled}
        scale={disabled ? "none" : "icon"}
        radius={size / 2}
        onPress={disabled ? undefined : onPress}
        style={(state) => [styles.button, { backgroundColor: !disabled && (state.pressed || state.hovered) ? theme.color.pressed : "transparent", opacity: disabled ? theme.opacity.disabled : 1 }]}
      >
        <Icon icon={vertical ? (start ? IconChevronUp : IconChevronDown) : start ? IconChevronLeft : IconChevronRight} size={ARROW_ICON} stroke={2} directional={!vertical} />
      </Pressable>
    </Surface>
  );
}

const styles = StyleSheet.create({ button: { flex: 1, alignItems: "center", justifyContent: "center" } });
