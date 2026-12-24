import type { ReactNode, Ref } from "react";
import { I18nManager, Platform, Text, type TextProps } from "react-native";
import { readableText, useDirection, useField, useTheme } from "@virtari-packages/native-core";
import type { TextRef } from "@virtari-packages/native-utils";
import { labelColor, labelType, requiredColor } from "./Label.tokens";
import { useLabelPress } from "./LabelScope";

export interface LabelProps extends Omit<TextProps, "ref"> {
  /** Adds the required marker. */
  required?: boolean;
  /** What marks a required field. Hidden from screen readers, which hear the control's own state. */
  requiredIndicator?: ReactNode;
  disabled?: boolean;
  invalid?: boolean;
  ref?: Ref<TextRef>;
}

/** Names a control. Inside a `Field` or `FormItem` a press focuses the control, as `htmlFor` does on the web. */
export function Label({ required = false, requiredIndicator = "*", disabled, invalid = false, onPress, style, children, ref, ...props }: LabelProps) {
  const theme = useTheme();
  const direction = useDirection();
  const field = useField();
  const focusControl = useLabelPress();
  const off = disabled ?? field?.disabled ?? false;
  const press = off ? undefined : onPress ?? (focusControl ? () => focusControl() : undefined);
  const start = (direction === "ltr") !== (Platform.OS !== "web" && I18nManager.isRTL) ? "left" : "right";
  return (
    <Text
      accessibilityLabel={readableText(children) || undefined}
      suppressHighlighting
      {...props}
      ref={ref}
      onPress={press}
      style={[
        labelType(theme),
        { color: labelColor(theme, { disabled: off, invalid }), textAlign: start },
        style,
      ]}
    >
      {children}
      {required ? (
        <Text aria-hidden importantForAccessibility="no" style={{ color: requiredColor(theme, off) }}>{" "}{requiredIndicator}</Text>
      ) : null}
    </Text>
  );
}
