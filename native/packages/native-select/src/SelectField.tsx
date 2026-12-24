import { useId, useMemo, type ReactNode } from "react";
import { I18nManager, Platform, Text, View, type StyleProp, type ViewStyle } from "react-native";
import IconAlertCircle from "@tabler/icons-react-native/IconAlertCircle";
import { ContentStyleContext, FieldContext, controlText, readableText, useDirection, useField, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Collapse } from "@virtari-packages/native-primitives";

export interface SelectFieldProps {
  label?: ReactNode;
  /** Helper words. Spoken as the control's hint. */
  description?: ReactNode;
  /** Error words. A field with an error is invalid unless `invalid` says otherwise. */
  error?: ReactNode;
  counter?: ReactNode;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Spoken with the hint of a required field. */
  requiredLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** A `Select` or `Combobox`. It takes its name, hint and state from here. */
  children: ReactNode;
}

const given = (node: ReactNode) => node != null && typeof node !== "boolean" && node !== "";

/** Label, control, helper text and error in one unit. */
export function SelectField({ label, description, error, counter, invalid, required = false, disabled, readOnly, requiredLabel = "required", style, children }: SelectFieldProps) {
  const theme = useTheme();
  const parent = useField();
  const labelId = useId();
  const start = (useDirection() === "ltr") !== (Platform.OS !== "web" && I18nManager.isRTL) ? "left" as const : "right" as const;
  const off = disabled ?? parent?.disabled ?? false;
  const failed = given(error);
  const wrong = invalid ?? (failed || (parent?.invalid ?? false));
  const words = readableText(label);
  const hint = [failed ? readableText(error) : "", readableText(description), required ? requiredLabel : ""].filter(Boolean).join(" ");
  const field = useMemo(() => ({
    labelId: words ? labelId : undefined, label: words || undefined, description: hint || undefined, invalid: wrong, required, disabled: off, readOnly: readOnly ?? parent?.readOnly,
  }), [labelId, words, hint, wrong, required, off, readOnly, parent?.readOnly]);
  const { color } = theme;
  const meta = (ink: string) => ({ color: ink, iconSize: 14, text: theme.type("xs", "normal", "snug") });
  return (
    <View style={style}>
      {given(label) ? (
        <Text nativeID={labelId} accessibilityLabel={words} style={[theme.type("sm", "medium", "snug"), { marginBottom: theme.spacing.labelGap, textAlign: start, color: off ? color.textDisabled : wrong ? color.dangerText : color.text }]}>
          {label}
          {required ? <Text aria-hidden importantForAccessibility="no" style={{ color: off ? color.textDisabled : color.dangerText }}>{" *"}</Text> : null}
        </Text>
      ) : null}
      <FieldContext.Provider value={field}>{children}</FieldContext.Provider>
      {given(description) || given(counter) ? (
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: theme.space[2], marginTop: theme.spacing.labelGap }}>
          <ContentStyleContext.Provider value={meta(color.textMuted)}>
            <View style={{ flex: 1 }}>{controlText(description, { style: { textAlign: start } })}</View>
            {controlText(counter)}
          </ContentStyleContext.Provider>
        </View>
      ) : null}
      <View accessibilityLiveRegion="polite" aria-live="polite">
        <Collapse open={failed} spring="slide">
          <View style={{ flexDirection: "row", gap: theme.space[1], paddingTop: theme.spacing.labelGap }}>
            <ContentStyleContext.Provider value={meta(color.dangerText)}>
              <Icon icon={IconAlertCircle} stroke={2} style={{ marginTop: 1 }} />
              {controlText(error, { style: { flexShrink: 1 } })}
            </ContentStyleContext.Provider>
          </View>
        </Collapse>
      </View>
    </View>
  );
}
