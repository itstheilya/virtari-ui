import { useEffect, useRef, useState, type Ref } from "react";
import { AccessibilityInfo, Platform, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay } from "react-native-reanimated";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import { ContentStyleContext, directionProps, useFieldControl, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { useFailedCheckShake, useFieldTarget } from "@virtari-packages/native-fieldset";
import { Icon } from "@virtari-packages/native-icons";
import { composeHandlers, mergeRefs, springTo, useControllableState, type TextInputRef } from "@virtari-packages/native-utils";
import { cleanCode, type OtpInputType } from "./code";
import { OtpCell } from "./OtpCell";
import { OTP_BADGE, OTP_MOTION, OTP_SIZES, type OtpInputSize } from "./OtpInput.tokens";

export interface OtpInputProps extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "editable" | "maxLength" | "multiline" | "selection" | "secureTextEntry" | "style" | "ref"> {
  /** Number of cells. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Runs once each time the last empty cell is filled. */
  onComplete?: (value: string) => void;
  type?: OtpInputType;
  /** Shows dots, and hides the characters from screen readers too. */
  mask?: boolean;
  size?: OtpInputSize;
  /** The code was refused: the cells turn to the error color and shake once. */
  invalid?: boolean;
  /** The code was accepted: a hop runs through the cells and a check mark lands on the last one. */
  valid?: boolean;
  /** Spoken when `valid` turns on. */
  validLabel?: string;
  required?: boolean;
  disabled?: boolean;
  /** Name for screen readers. A surrounding field's label is used when this is left out. */
  label?: string;
  /** Turns Persian and Arabic digits into 0 to 9. */
  normalizeDigits?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

export function OtpInput({
  length = 6, value: controlledValue, defaultValue = "", onChange, onComplete, type = "numeric", mask = false, size = "md",
  invalid: ownInvalid, valid = false, validLabel = "Code accepted", required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly, label, normalizeDigits = true,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, onFocus, onBlur, onSelectionChange, style, ref, ...props
}: OtpInputProps) {
  const theme = useTheme();
  const { invalid, required, disabled, readOnly, accessibilityProps } = useFieldControl({
    invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly,
    accessibilityLabel: accessibilityLabel ?? label, accessibilityLabelledBy: accessibilityLabelledBy as string | string[] | undefined, accessibilityHint,
  });
  const [value, setValue] = useControllableState({ value: controlledValue, defaultValue, onChange });
  const code = cleanCode(value, type, length, normalizeDigits);
  const locked = disabled || readOnly;
  const accepted = valid && !invalid && !disabled;
  const [focused, setFocused] = useState(false);
  const [caret, setCaret] = useState(code.length);
  const input = useRef<TextInputRef>(null);
  useFieldTarget(input, { invalid, disabled, readOnly });
  const shake = useFailedCheckShake(invalid);

  // Cells filled by one paste or autofill land one after another.
  const previous = useRef(code);
  const firstNew = [...code].findIndex((char, index) => char !== previous.current[index]);
  useEffect(() => { previous.current = code; }, [code]);

  const change = (text: string) => {
    if (locked) return;
    const next = cleanCode(text, type, length, normalizeDigits);
    setValue(next);
    if (next.length === length && next !== code) onComplete?.(next);
  };

  const wasAccepted = useRef(accepted);
  useEffect(() => {
    if (accepted && !wasAccepted.current) AccessibilityInfo.announceForAccessibility(validLabel);
    wasAccepted.current = accepted;
  }, [accepted, validLabel]);

  const metrics = OTP_SIZES[size];
  const cell = theme.size[size];
  const textStyle: TextStyle = { ...theme.type(metrics.text, "semibold"), fontVariant: ["tabular-nums"] };
  const active = focused && !locked ? Math.min(caret, code.length, length - 1) : -1;
  const status = invalid ? "error" : accepted ? "success" : undefined;

  return (
    // A code reads left to right in every language.
    <Animated.View {...directionProps("ltr")} style={[styles.root, { direction: "ltr" }, shake, style]}>
      <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden pointerEvents="none" style={[styles.row, { gap: theme.space[metrics.gap] }]}>
        {Array.from({ length }, (_, index) => (
          <OtpCell
            key={index}
            index={index}
            char={code[index] ? (mask ? "•" : code[index]) : ""}
            turn={firstNew < 0 ? 0 : Math.max(0, index - firstNew)}
            size={cell}
            active={index === active}
            status={status}
            disabled={disabled}
            readOnly={readOnly}
            textStyle={textStyle}
          />
        ))}
      </View>
      <TextInput
        autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
        textContentType="oneTimeCode"
        importantForAutofill="yes"
        keyboardType={type === "numeric" ? "number-pad" : Platform.OS === "ios" ? "ascii-capable" : "default"}
        autoCapitalize={type === "numeric" ? "none" : "characters"}
        autoCorrect={false}
        spellCheck={false}
        returnKeyType="done"
        keyboardAppearance={theme.isDark ? "dark" : "light"}
        {...props}
        {...accessibilityProps}
        accessibilityLabel={accessibilityProps.accessibilityLabel ?? "One-time password"}
        {...(Platform.OS === "web" ? { "aria-invalid": invalid || undefined, "aria-description": accessibilityProps.accessibilityHint, "aria-required": required || undefined } as object : null)}
        accessibilityState={{ disabled }}
        ref={mergeRefs(input, ref)}
        editable={!locked}
        secureTextEntry={mask}
        value={code}
        onChangeText={change}
        onSelectionChange={composeHandlers(onSelectionChange, (event) => setCaret(event.nativeEvent.selection.start))}
        onFocus={composeHandlers(onFocus, () => setFocused(true))}
        onBlur={composeHandlers(onBlur, () => setFocused(false))}
        caretHidden
        selectionColor="transparent"
        underlineColorAndroid="transparent"
        style={[StyleSheet.absoluteFill, styles.input, webInput]}
      />
      {accepted ? <AcceptedBadge delay={(length - 1) * OTP_MOTION.passStagger} /> : null}
    </Animated.View>
  );
}

function AcceptedBadge({ delay }: { delay: number }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const size = useSharedValue(reduced ? 1 : 0);
  useEffect(() => { size.value = reduced ? 1 : withDelay(delay, springTo(1, "bud")); }, [delay, reduced, size]);
  const land = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  return (
    <Animated.View pointerEvents="none" aria-hidden style={[styles.badge, { backgroundColor: theme.color.successSolid, borderColor: theme.surface.canvas }, land]}>
      <ContentStyleContext.Provider value={{ color: theme.color.onSuccess }}>
        <Icon icon={IconCheck} size={OTP_BADGE - 6} stroke={3} />
      </ContentStyleContext.Provider>
    </Animated.View>
  );
}

const webInput = (Platform.OS === "web" ? { outlineStyle: "none", caretColor: "transparent", opacity: 0 } : null) as unknown as TextStyle | null;
const styles = StyleSheet.create({
  root: { alignSelf: "flex-start", maxWidth: "100%" },
  row: { flexDirection: "row", alignItems: "center", maxWidth: "100%" },
  /*
   * The real input lies over the cells and takes every touch, so autofill, the paste menu and
   * screen readers meet an ordinary text field. Its text is one point tall at the far left:
   * a tap on any cell then puts the caret after the last character. Under 0.01 iOS would stop
   * sending touches.
   */
  input: { opacity: 0.02, color: "transparent", backgroundColor: "transparent", fontSize: 1, padding: 0, borderWidth: 0, textAlign: "left" },
  badge: { position: "absolute", top: -OTP_BADGE / 3, right: -OTP_BADGE / 3, width: OTP_BADGE, height: OTP_BADGE, borderRadius: OTP_BADGE / 2, borderWidth: 1.5, alignItems: "center", justifyContent: "center", zIndex: 2 },
});
