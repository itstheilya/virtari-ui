import { useRef, useState, type Ref } from "react";
import { Platform, StyleSheet, TextInput, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from "react-native";
import Animated from "react-native-reanimated";
import { useDirection, useFieldControl, useGlassTheme } from "@virtari-packages/native-core";
import { useFailedCheckShake, useFieldTarget } from "@virtari-packages/native-fieldset";
import { FieldFrame, useFieldGlass } from "@virtari-packages/native-primitives";
import { composeHandlers, mergeRefs, type TextInputRef } from "@virtari-packages/native-utils";
import type { CountryCode } from "./countries";
import type { PhoneInputValue } from "./phone";
import { PhoneInputCountrySelect, type PhoneInputCountrySelectProps } from "./PhoneInputCountrySelect";
import { PHONE_INPUT_SIZES, editSize, type PhoneInputSize } from "./PhoneInput.tokens";
import { usePhoneInput } from "./usePhoneInput";

export interface PhoneInputProps
  extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "editable" | "multiline" | "style" | "ref">,
    Pick<PhoneInputCountrySelectProps, "allowedCountries" | "preferredCountries" | "locale" | "labels" | "searchPlaceholder" | "label"> {
  /** E.164 (`+14155552671`) or a national number. */
  value?: string;
  defaultValue?: string;
  /** Used until the number says otherwise. */
  defaultCountry?: CountryCode;
  /** Runs on every edit and on a new country. */
  onChange?: (next: PhoneInputValue) => void;
  onValidityChange?: (isValid: boolean) => void;
  /** Turns Persian and Arabic digits into 0 to 9. */
  normalizeDigits?: boolean;
  size?: PhoneInputSize;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

export function PhoneInput({
  value, defaultValue, defaultCountry, allowedCountries, preferredCountries, onChange, onValidityChange, normalizeDigits = true, locale, labels, searchPlaceholder, label,
  size = "md", invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, onFocus, onBlur, onSubmitEditing, style, ref, ...props
}: PhoneInputProps) {
  const rtl = useDirection() === "rtl";
  const { invalid, required, disabled, readOnly, accessibilityProps } = useFieldControl({
    invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly,
    accessibilityLabel: accessibilityLabel ?? label, accessibilityLabelledBy: accessibilityLabelledBy as string | string[] | undefined, accessibilityHint,
  });
  const theme = useGlassTheme(useFieldGlass(disabled));
  const phone = usePhoneInput({ value, defaultValue, defaultCountry, allowedCountries, onChange, onValidityChange, normalize: normalizeDigits });
  const [focused, setFocused] = useState(false);
  const input = useRef<TextInputRef>(null);
  const form = useFieldTarget(input, { invalid, disabled, readOnly });
  const shake = useFailedCheckShake(invalid);
  const locked = disabled || readOnly;
  const metrics = PHONE_INPUT_SIZES[size];
  const { lineHeight: _, ...font } = theme.type(editSize(theme, metrics.text));
  const corner = Math.max(0, theme.radius.input - 1);

  return (
    <Animated.View style={[shake, style]}>
      <FieldFrame size={size} focused={focused} disabled={disabled} readOnly={readOnly} status={invalid ? "error" : undefined} style={styles.frame}>
        <PhoneInputCountrySelect
          country={phone.country}
          onCountryChange={phone.setCountry}
          size={size}
          allowedCountries={allowedCountries}
          preferredCountries={preferredCountries}
          locale={locale}
          labels={labels}
          searchPlaceholder={searchPlaceholder}
          label={accessibilityProps.accessibilityLabel}
          disabled={disabled}
          style={{ borderRadius: 0, borderTopStartRadius: corner, borderBottomStartRadius: corner, borderEndWidth: 1, borderEndColor: theme.color.borderMuted }}
        />
        <TextInput
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          autoCorrect={false}
          keyboardAppearance={theme.isDark ? "dark" : "light"}
          placeholderTextColor={disabled ? theme.color.textDisabled : theme.color.textPlaceholder}
          selectionColor={theme.color.ring}
          cursorColor={theme.color.ring}
          {...props}
          {...accessibilityProps}
          {...(Platform.OS === "web" ? { dir: "ltr", "aria-invalid": invalid || undefined, "aria-description": accessibilityProps.accessibilityHint, "aria-required": required || undefined } as object : null)}
          accessibilityState={{ disabled }}
          ref={mergeRefs(input, ref)}
          editable={!locked}
          value={phone.value.national}
          onChangeText={(text) => { if (!locked) phone.setNational(text); }}
          // Not composed: the web has already prevented the key's default by the time this runs.
          onSubmitEditing={(event) => {
            onSubmitEditing?.(event);
            if (form.inForm) form.advance();
          }}
          onFocus={composeHandlers(onFocus, () => setFocused(true))}
          onBlur={composeHandlers(onBlur, () => setFocused(false))}
          style={[
            font, styles.input, platformInput,
            { color: disabled ? theme.color.textDisabled : theme.color.text, paddingHorizontal: theme.space[metrics.padding], textAlign: rtl ? "right" : "left" },
          ]}
        />
      </FieldFrame>
    </Animated.View>
  );
}

/* A phone number reads left to right in every language. It still starts next to the country. */
const platformInput = (Platform.OS === "web" ? { outlineStyle: "none", position: "relative" } : { direction: "ltr" }) as unknown as TextStyle;
const styles = StyleSheet.create({
  frame: { paddingHorizontal: 0, gap: 0, alignItems: "stretch" },
  input: { flex: 1, minWidth: 0, paddingVertical: 0, writingDirection: "ltr", fontVariant: ["tabular-nums"] },
});
