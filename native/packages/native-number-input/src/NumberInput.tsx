import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type Ref } from "react";
import {
  AccessibilityInfo, Platform, Pressable as RNPressable, StyleSheet, TextInput, View,
  type AccessibilityActionEvent, type BlurEvent, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useDirection, useFieldControl, useReducedMotion, useGlassTheme } from "@virtari-packages/native-core";
import { useFailedCheckShake, useFieldTarget } from "@virtari-packages/native-fieldset";
import { FieldFrame, useFieldGlass } from "@virtari-packages/native-primitives";
import { composeHandlers, mergeRefs, rubberBand, springTo, type TextInputRef } from "@virtari-packages/native-utils";
import { DigitRoll, type Roll } from "./DigitRoll";
import { localize, numberSymbols, parseDraft, toDraft } from "./number";
import { NUMBER_INPUT_SIZES, ROLL, SCRUB, editSize, type NumberInputSize, type NumberInputStepper } from "./NumberInput.tokens";
import { StepButton } from "./StepButton";

export interface NumberInputProps extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "editable" | "style" | "ref"> {
  /** `undefined` is an empty field. Passing the prop at all makes the field controlled. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Decimal places. `0` shows the plain number pad. */
  precision?: number;
  /** Bring a typed number back between `min` and `max` when the field is left. */
  clampOnBlur?: boolean;
  size?: NumberInputSize;
  stepper?: NumberInputStepper;
  /** Lets the number be dragged sideways to change it, while it is not being typed in. */
  scrub?: boolean;
  /** Digits and decimal mark to show, as a BCP 47 tag such as `fa` or `de`. Any script can be typed either way. */
  locale?: string;
  /** What a screen reader says for the value, such as "3 guests". */
  formatValue?: (value: number) => string;
  incrementLabel?: string;
  decrementLabel?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

export function NumberInput(allProps: NumberInputProps) {
  const {
    value, defaultValue, onChange, min, max, step = 1, precision, clampOnBlur = true, size = "md", stepper = "inline", scrub = false,
    locale, formatValue, incrementLabel = "Increase value", decrementLabel = "Decrease value",
    invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly,
    accessibilityLabel, accessibilityLabelledBy, accessibilityHint, keyboardType, onFocus, onBlur, onKeyPress, onSubmitEditing, onAccessibilityAction, style, ref, ...props
  } = allProps;
  const rtl = useDirection() === "rtl";
  const reduced = useReducedMotion();
  const { invalid, required, disabled, readOnly, accessibilityProps } = useFieldControl({
    invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly, accessibilityLabel, accessibilityLabelledBy: accessibilityLabelledBy as string | string[] | undefined, accessibilityHint,
  });
  const theme = useGlassTheme(useFieldGlass(disabled));
  const symbols = useMemo(() => numberSymbols(locale), [locale]);
  const controlled = "value" in allProps;
  const [draft, setDraft] = useState(() => String(value ?? defaultValue ?? ""));
  // "-" and "1." stay as typed while they mean the same number. A different outside value wins.
  const shown = controlled && !Object.is(value, parseDraft(draft)) ? String(value ?? "") : draft;
  const current = parseDraft(shown);
  const text = localize(shown, symbols);
  const locked = disabled || readOnly;
  const amount = Number.isFinite(step) && step > 0 ? step : 1;

  const input = useRef<TextInputRef>(null);
  const [focused, setFocused] = useState(false);
  const [roll, setRoll] = useState<Roll | null>(null);
  const form = useFieldTarget(input, { invalid, disabled, readOnly });
  const shake = useFailedCheckShake(invalid);
  // Repeats and drags outrun rendering, so steps start from here.
  const latest = useRef(shown);
  useLayoutEffect(() => { latest.current = shown; }, [shown]);

  const limit = (number: number) => {
    let next = number;
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    if (precision !== undefined) next = Number(next.toFixed(Math.min(100, Math.max(0, precision))));
    return next;
  };
  const commit = (next: string) => {
    const before = parseDraft(latest.current), after = parseDraft(next);
    latest.current = next;
    setDraft(next);
    if (!Object.is(before, after)) onChange?.(after);
  };

  const rolledAt = useRef(-Infinity);
  const moveTo = (number: number, quiet = false) => {
    const from = parseDraft(latest.current);
    const next = limit(Number(number.toPrecision(15)));
    if (locked || Object.is(next, from)) return false;
    const now = performance.now();
    if (!quiet && !reduced && from !== undefined && now - rolledAt.current > ROLL.minGap) {
      setRoll({ from: localize(latest.current, symbols), to: localize(String(next), symbols), direction: next > from ? 1 : -1, id: now });
    } else setRoll(null);
    rolledAt.current = now;
    commit(String(next));
    return true;
  };
  const stepBy = (steps: number, quiet = false) => moveTo((parseDraft(latest.current) ?? min ?? 0) + steps * amount, quiet);
  const announce = () => {
    const now = parseDraft(latest.current);
    if (now !== undefined) AccessibilityInfo.announceForAccessibility(formatValue?.(now) ?? localize(latest.current, symbols));
  };

  useEffect(() => {
    if (!roll) return;
    const timer = setTimeout(() => setRoll(null), ROLL.length);
    return () => clearTimeout(timer);
  }, [roll]);

  const canScrub = scrub && !locked && !focused;
  const lean = useSharedValue(0);
  const ticks = useSharedValue(0);
  const start = useRef(0);
  const dragged = useRef(false);
  const grab = useCallback(() => {
    dragged.current = true;
    start.current = parseDraft(latest.current) ?? min ?? 0;
  }, [min]);
  // Browsers send a click after a drag. It must not open the field.
  const release = useCallback(() => { setTimeout(() => { dragged.current = false; }, 60); }, []);
  const drag = (count: number) => { moveTo(start.current + count * amount, true); };
  const forward = rtl ? -1 : 1;
  const pan = usePanGesture({
    enabled: canScrub,
    activeOffsetX: [-SCRUB.slop, SCRUB.slop],
    failOffsetY: [-SCRUB.slop, SCRUB.slop],
    onActivate: () => {
      ticks.value = 0;
      scheduleOnRN(grab);
    },
    onUpdate: (event) => {
      lean.value = reduced ? 0 : rubberBand(event.translationX, SCRUB.lean);
      const count = Math.trunc((event.translationX * forward) / SCRUB.pointsPerStep);
      if (count === ticks.value) return;
      ticks.value = count;
      scheduleOnRN(drag, count);
    },
    onFinalize: () => {
      lean.value = springTo(0, "gel", reduced);
      scheduleOnRN(release);
    },
  });
  const leaning = useAnimatedStyle(() => ({ transform: [{ translateX: lean.value }] }));

  const metrics = NUMBER_INPUT_SIZES[size];
  const { lineHeight: _, ...font } = theme.type(editSize(theme, metrics.text));
  const inset = theme.space[metrics.padding];
  const center = stepper === "inline" && !readOnly;
  const textStyle: TextStyle = { ...font, color: disabled ? theme.color.textDisabled : theme.color.text, fontVariant: ["tabular-nums"] };
  const corner = Math.max(0, theme.radius.input - 1);
  const atMin = min !== undefined && current !== undefined && current <= min;
  const atMax = max !== undefined && current !== undefined && current >= max;

  const button = (direction: 1 | -1, corners: ViewStyle, divider: "start" | "end") => (
    <StepButton
      direction={direction}
      label={direction > 0 ? incrementLabel : decrementLabel}
      disabled={disabled || (direction > 0 ? atMax : atMin)}
      width={theme.size[size]}
      iconSize={metrics.icon}
      corners={corners}
      divider={divider}
      onStep={(by, held) => stepBy(by, held)}
      onRelease={announce}
    />
  );
  const keyboard = keyboardType ?? (min !== undefined && min >= 0
    ? precision === 0 ? "number-pad" : "decimal-pad"
    : Platform.OS === "ios" ? "numbers-and-punctuation" : "numeric");

  const leave = (_event: BlurEvent) => {
    setFocused(false);
    if (locked) return;
    const number = parseDraft(latest.current);
    commit(number === undefined ? "" : String(clampOnBlur ? limit(number) : number));
  };
  const act = ({ nativeEvent }: AccessibilityActionEvent) => {
    if (nativeEvent.actionName === "increment" ? stepBy(1) : nativeEvent.actionName === "decrement" && stepBy(-1)) announce();
  };

  return (
    <Animated.View style={[shake, style]}>
      <FieldFrame size={size} focused={focused} disabled={disabled} readOnly={readOnly} status={invalid ? "error" : undefined} style={styles.frame}>
        {center ? button(-1, { borderTopStartRadius: corner, borderBottomStartRadius: corner }, "end") : null}
        <GestureDetector gesture={pan} touchAction="pan-y">
          <View style={styles.field} collapsable={false}>
            <Animated.View style={[styles.fill, leaning]}>
              <TextInput
                autoCorrect={false}
                autoComplete="off"
                autoCapitalize="none"
                keyboardAppearance={theme.isDark ? "dark" : "light"}
                placeholderTextColor={disabled ? theme.color.textDisabled : theme.color.textPlaceholder}
                selectionColor={theme.color.ring}
                cursorColor={theme.color.ring}
                {...props}
                {...accessibilityProps}
                {...(Platform.OS === "web" ? { dir: "ltr", role: "spinbutton", "aria-valuenow": current, "aria-valuemin": min, "aria-valuemax": max, "aria-valuetext": current !== undefined ? formatValue?.(current) : undefined, "aria-invalid": invalid || undefined, "aria-description": accessibilityProps.accessibilityHint, "aria-required": required || undefined } as object : null)}
                accessibilityState={{ disabled }}
                accessibilityValue={Platform.OS !== "web" && formatValue && current !== undefined ? { text: formatValue(current) } : undefined}
                accessibilityActions={locked ? undefined : [{ name: "increment", label: incrementLabel }, { name: "decrement", label: decrementLabel }]}
                onAccessibilityAction={composeHandlers(onAccessibilityAction, act)}
                ref={mergeRefs(input, ref)}
                keyboardType={keyboard}
                editable={!locked}
                value={text}
                // Until it is focused the number is a handle. The press layer below opens it for typing.
                pointerEvents={canScrub ? "none" : "auto"}
                onChangeText={(typed) => {
                  const next = toDraft(typed, symbols, typed.length - text.length > 1);
                  if (locked || next === null) return;
                  setRoll(null);
                  commit(next);
                }}
                // Not composed: the web has already prevented the key's default by the time this runs.
                onSubmitEditing={(event) => {
                  onSubmitEditing?.(event);
                  if (form.inForm) form.advance();
                }}
                onKeyPress={composeHandlers(onKeyPress, (event) => {
                  const steps = { ArrowUp: 1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.nativeEvent.key];
                  if (!steps || locked) return;
                  event.preventDefault();
                  stepBy(steps);
                })}
                onFocus={composeHandlers(onFocus, () => setFocused(true))}
                onBlur={composeHandlers(onBlur, leave)}
                style={[
                  styles.input, textStyle, platformInput,
                  { paddingHorizontal: inset, textAlign: center ? "center" : rtl ? "right" : "left" },
                  roll ? { color: "transparent" } : null,
                ]}
              />
              {roll ? <DigitRoll key={roll.id} roll={roll} textStyle={textStyle} style={{ paddingHorizontal: inset, justifyContent: center ? "center" : rtl ? "flex-end" : "flex-start" }} /> : null}
            </Animated.View>
            {canScrub ? <RNPressable accessible={false} focusable={false} tabIndex={-1} aria-hidden style={[StyleSheet.absoluteFill, webScrub]} onPress={() => { if (!dragged.current) input.current?.focus(); }} /> : null}
          </View>
        </GestureDetector>
        {readOnly ? null : (
          <>
            {center ? null : button(-1, {}, "start")}
            {button(1, { borderTopEndRadius: corner, borderBottomEndRadius: corner }, "start")}
          </>
        )}
      </FieldFrame>
    </Animated.View>
  );
}

/* A number reads left to right in every language, so a minus sign stays in front. */
const platformInput = (Platform.OS === "web" ? { outlineStyle: "none" } : { direction: "ltr" }) as unknown as TextStyle;
const webScrub = (Platform.OS === "web" ? { cursor: "ew-resize" } : null) as unknown as ViewStyle | null;
const styles = StyleSheet.create({
  frame: { paddingHorizontal: 0, gap: 0, alignItems: "stretch" },
  field: { flex: 1, minWidth: 0 },
  fill: { flex: 1 },
  input: { flex: 1, minWidth: 0, width: "100%", paddingVertical: 0, writingDirection: "ltr" },
});
