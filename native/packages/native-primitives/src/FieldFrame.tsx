import type { ReactNode, Ref } from "react";
import { Platform, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { ControlGlass, GlassInk, useControlGlass, useTheme, type ControlSize, type Theme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";

export type FieldStatus = "success" | "warning" | "error";
export interface FieldFrameState {
  focused?: boolean;
  hovered?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  status?: FieldStatus;
  radius?: number;
  /** The field lies on `ControlGlass`: its fill is the glass, and an invalid one takes an outline. Ask `useFieldGlass`. */
  glass?: boolean;
}

/** How wide the outline of an invalid field on glass is. It lies inside the edge. */
export const FIELD_GLASS_OUTLINE = 1.5;

/** Whether a field is drawn as glass. A disabled one keeps its opaque fill, which says it is off. */
export const useFieldGlass = (disabled = false): boolean => useControlGlass() && !disabled;

/** Fill, 3:1 boundary, status and focus ring shared by every editable control. */
export function fieldFrameStyle(theme: Theme, { focused, hovered, disabled, readOnly, status, radius = theme.radius.input, glass = false }: FieldFrameState): ViewStyle {
  const { fill, cue, line, lineHover, shadow } = theme.surface.field;
  const { color } = theme;
  const tone = status === "error" ? color.ringError : status === "success" ? color.ringSuccess : status === "warning" ? color.ringWarning : null;
  const edge = disabled ? color.borderDisabled : tone ?? (focused ? color.borderInputFocus : hovered ? lineHover : line);
  const clear = glass && !disabled;
  const full = cue === "border" || tone !== null || clear;
  return {
    borderRadius: radius,
    backgroundColor: disabled ? color.bgDisabled : readOnly || clear ? "transparent" : fill,
    borderWidth: 1,
    borderColor: full ? edge : "transparent",
    borderBottomColor: edge,
    boxShadow: shadow && !disabled ? shadow : undefined,
    ...(focused
      ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: 0, outlineColor: tone ?? color.ring }
      : clear && status === "error" ? { outlineStyle: "solid", outlineWidth: FIELD_GLASS_OUTLINE, outlineOffset: -FIELD_GLASS_OUTLINE, outlineColor: color.ringError }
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
  const glass = useFieldGlass(disabled);
  // A capsule keeps the corner of its one-line height when the field grows.
  const corner = Math.min(radius ?? theme.radius.input, theme.size[size] / 2);
  return (
    <View
      {...props}
      ref={ref}
      style={[
        { minHeight: theme.size[size], flexDirection: "row", alignItems: "center", paddingHorizontal: theme.spacing.controlPaddingInline, gap: theme.spacing.gapIcon },
        fieldFrameStyle(theme, { focused, hovered, disabled, readOnly, status, radius: corner, glass }),
        style,
      ]}
    >
      {glass ? <ControlGlass radius={corner} /> : null}
      <GlassInk on={glass}>{children}</GlassInk>
    </View>
  );
}
