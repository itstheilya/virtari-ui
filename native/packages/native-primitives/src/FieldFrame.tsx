import type { ReactNode, Ref } from "react";
import { Platform, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useTheme, type ControlSize, type Theme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";

export type FieldStatus = "success" | "warning" | "error";
export interface FieldFrameState {
  focused?: boolean;
  hovered?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  status?: FieldStatus;
  radius?: number;
}

/** Fill, 3:1 boundary, status and focus ring shared by every editable control. */
export function fieldFrameStyle(theme: Theme, { focused, hovered, disabled, readOnly, status, radius = theme.radius.input }: FieldFrameState): ViewStyle {
  const { fill, cue, line, lineHover, shadow } = theme.surface.field;
  const { color } = theme;
  const tone = status === "error" ? color.ringError : status === "success" ? color.ringSuccess : status === "warning" ? color.ringWarning : null;
  const edge = disabled ? color.borderDisabled : tone ?? (focused ? color.borderInputFocus : hovered ? lineHover : line);
  const full = cue === "border" || tone !== null;
  return {
    borderRadius: radius,
    backgroundColor: disabled ? color.bgDisabled : readOnly ? "transparent" : fill,
    borderWidth: 1,
    borderColor: full ? edge : "transparent",
    borderBottomColor: edge,
    boxShadow: shadow && !disabled ? shadow : undefined,
    ...(focused
      ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: 0, outlineColor: tone ?? color.ring }
      : Platform.OS === "web" ? { outlineWidth: 0 } : null),
  };
}

export interface FieldFrameProps extends Omit<ViewProps, "ref">, FieldFrameState {
  size?: ControlSize;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** The shell of a text field: a row that is at least the control height and grows with its text. */
export function FieldFrame({ size = "md", focused, hovered, disabled, readOnly, status, radius, style, children, ref, ...props }: FieldFrameProps) {
  const theme = useTheme();
  return (
    <View
      {...props}
      ref={ref}
      style={[
        { minHeight: theme.size[size], flexDirection: "row", alignItems: "center", paddingHorizontal: theme.spacing.controlPaddingInline, gap: theme.spacing.gapIcon },
        fieldFrameStyle(theme, { focused, hovered, disabled, readOnly, status, radius }),
        style,
      ]}
    >
      {children}
    </View>
  );
}
