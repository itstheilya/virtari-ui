import { Children, useMemo, type ReactNode } from "react";
import { Platform, StyleSheet, type GestureResponderEvent } from "react-native";
import { ContentStyleContext, ControlGlass, controlText, readableText, useControlGlass, useGlassMode, useTheme } from "@virtari-packages/native-core";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { useControllableState } from "@virtari-packages/native-utils";
import { TOGGLE_SIZES, toggleGlass, togglePaint, type ToggleSize, type ToggleVariant } from "./Toggle.tokens";

export interface ToggleProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "swell" | "pull" | "pulse" | "body" | "under"> {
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
  // In a glass mode a toggle is clear glass that swells under a press, and is filled with the primary color while it is on.
  const glass = useControlGlass(), mode = useGlassMode();
  const [on, setOn] = useControllableState({ value: pressed, defaultValue: defaultPressed, onChange: onPressedChange });
  const paintOf = (down: boolean) => (glass || (mode && on) ? toggleGlass(theme, on, down) : togglePaint(theme, variant, on, down));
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
      scale={icon ? "icon" : "chip"}
      light={mode && on ? theme.color.onPrimary : glass ? theme.color.text : togglePaint(theme, variant, true, false).ink}
      swell={glass}
      radius={Math.min(theme.radius.toggle, theme.size["3xl"] / 2)}
      under={glass && !on ? <ControlGlass radius={Math.min(theme.radius.toggle, height / 2)} /> : null}
      onPress={(event: GestureResponderEvent) => {
        onPress?.(event);
        if (!event?.defaultPrevented) setOn((now) => !now);
      }}
      style={(state) => {
        const paint = paintOf(state.pressed || state.hovered);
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
      {(state) => <Content color={paintOf(state.pressed || state.hovered).ink} size={size}>{children}</Content>}
    </Pressable>
  );
}

function Content({ color, size, children }: { color: string; size: ToggleSize; children: ReactNode }) {
  const theme = useTheme();
  const value = useMemo(() => ({ color, iconSize: TOGGLE_SIZES[size].icon, ownsIcons: true, text: theme.type(TOGGLE_SIZES[size].text, "medium") }), [color, size, theme]);
  return <ContentStyleContext.Provider value={value}>{controlText(children, { style: styles.label })}</ContentStyleContext.Provider>;
}

const styles = StyleSheet.create({
  root: { flexDirection: "row", alignItems: "center", justifyContent: "center", borderWidth: 1, maxWidth: "100%" },
  label: { flexShrink: 1, textAlign: "center" },
});
