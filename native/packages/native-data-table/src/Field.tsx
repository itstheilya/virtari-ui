import { useState, type ReactNode, type Ref } from "react";
import { I18nManager, Platform, StyleSheet, TextInput, type TextInputProps, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { useDirection, useTheme, type ControlSize } from "@virtari-packages/native-core";
import { FieldFrame, type FieldStatus } from "@virtari-packages/native-primitives";
import type { TextInputRef } from "@virtari-packages/native-utils";

export interface FieldProps extends Omit<TextInputProps, "ref" | "style"> {
  size?: ControlSize;
  status?: FieldStatus;
  before?: ReactNode;
  after?: ReactNode;
  style?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  ref?: Ref<TextInputRef>;
}

/** The text field used for search, filters and cell editing. */
export function Field({ size = "sm", status, before, after, style, inputStyle, onFocus, onBlur, ref, ...props }: FieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);
  // React Native swaps left and right by itself only when the whole app is right-to-left.
  const right = (useDirection() === "rtl") !== (Platform.OS !== "web" && I18nManager.isRTL);
  return (
    <FieldFrame size={size} focused={focused} status={status} style={style}>
      {before}
      <TextInput
        {...props}
        ref={ref}
        onFocus={(event) => { setFocused(true); onFocus?.(event); }}
        onBlur={(event) => { setFocused(false); onBlur?.(event); }}
        placeholderTextColor={theme.color.textPlaceholder}
        selectionColor={theme.color.primarySolid}
        style={[styles.input, { ...theme.type("sm"), lineHeight: undefined, color: theme.color.text, textAlign: right ? "right" : "left" }, Platform.OS === "web" ? { outlineWidth: 0, position: "relative" } : null, inputStyle]}
      />
      {after}
    </FieldFrame>
  );
}

const styles = StyleSheet.create({ input: { flex: 1, minWidth: 0, paddingVertical: 0, paddingHorizontal: 0 } });
