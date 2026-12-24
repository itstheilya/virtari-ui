import { Children, useMemo, type ReactNode } from "react";
import { Platform, StyleSheet, type GestureResponderEvent } from "react-native";
import { ContentStyleContext, controlText, readableText, useTheme } from "@virtari-packages/native-core";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { useControllableState } from "@virtari-packages/native-utils";
import { TOGGLE_SIZES, togglePaint, type ToggleSize, type ToggleVariant } from "./Toggle.tokens";

export interface ToggleProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring"> {
  /** Whether it is on. */
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  variant?: ToggleVariant;
  /** `md` is 44 points on touch. */
  size?: ToggleSize;
  children?: ReactNode;
}

/** A button that stays down, such as Bold. Keep its label the same in both states. */
export function Toggle({ pressed, defaultPressed = false, onPressedChange, variant = "default", size = "md", onPress, disabled, style, children, ...props }: ToggleProps) {
  const theme = useTheme();
  const [on, setOn] = useControllableState({ value: pressed, defaultValue: defaultPressed, onChange: onPressedChange });
  const metrics = TOGGLE_SIZES[size];
  const height = theme.size[size];
  const icon = !readableText(children) && Children.count(children) === 1;
  if (process.env.NODE_ENV !== "production" && icon && !props.accessibilityLabel && !props["aria-label"]) {
    console.warn("Virtari Toggle: an icon-only toggle needs accessibilityLabel.");
  }
  // ARIA has no toggle button role: there it is a button with a pressed state.
  const role = Platform.OS === "web"
    ? { accessibilityRole: "button" as const, "aria-pressed": on }
    : { accessibilityRole: "togglebutton" as const, "aria-checked": on };
  return (
    <Pressable
      {...role}
      {...props}
      disabled={disabled}
      scale={icon ? "icon" : "control"}
      light={togglePaint(theme, variant, true, false).ink}
      radius={theme.radius.toggle}
      onPress={(event: GestureResponderEvent) => {
        onPress?.(event);
        if (!event?.defaultPrevented) setOn((now) => !now);
      }}
      style={(state) => {
        const paint = togglePaint(theme, variant, on, state.pressed || state.hovered);
        return [
          styles.root,
          {
            gap: metrics.gap,
            minHeight: height,
            minWidth: height,
            paddingHorizontal: icon ? 0 : theme.space[metrics.padding],
            paddingVertical: theme.space[0.5],
            borderColor: paint.border,
            backgroundColor: paint.background,
          },
          disabled ? { opacity: theme.opacity.disabled } : null,
          typeof style === "function" ? style(state) : style,
        ];
      }}
    >
      {(state) => <Content color={togglePaint(theme, variant, on, state.pressed || state.hovered).ink} size={size}>{children}</Content>}
    </Pressable>
  );
}

function Content({ color, size, children }: { color: string; size: ToggleSize; children: ReactNode }) {
  const theme = useTheme();
  const value = useMemo(() => ({ color, iconSize: TOGGLE_SIZES[size].icon, text: theme.type(TOGGLE_SIZES[size].text, "medium") }), [color, size, theme]);
  return <ContentStyleContext.Provider value={value}>{controlText(children, { style: styles.label })}</ContentStyleContext.Provider>;
}

const styles = StyleSheet.create({
  root: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderWidth: 1, maxWidth: "100%" },
  label: { flexShrink: 1, textAlign: "center" },
});
