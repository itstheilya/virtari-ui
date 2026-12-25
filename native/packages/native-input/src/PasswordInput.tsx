import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconEye from "@tabler/icons-react-native/IconEye";
import IconEyeOff from "@tabler/icons-react-native/IconEyeOff";
import { BaseText, ContentStyleContext, useReducedMotion, useTheme, useCorner } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { composeHandlers, fadeTo, mergeRefs, springTo, useControllableState, useEvent, type TextInputRef, type ViewRef } from "@virtari-packages/native-utils";
import { Input, type InputProps } from "./Input";
import { InputAction, trackedText } from "./InputAction";
import { InputShell } from "./InputShell";
import { STRENGTH, strengthPaint } from "./Input.tokens";
import {
  analyzePasswordStrength, type PasswordRequirementConfig, type PasswordStrengthAnalysis, type PasswordStrengthOptions, type PasswordStrengthStandard,
} from "./passwordStrength";

export interface PasswordStrengthMeterProps extends Omit<ViewProps, "ref"> {
  analysis: PasswordStrengthAnalysis;
  /** Title of the bar, and its name for screen readers. */
  label?: string;
  strengthFormatter?: (analysis: PasswordStrengthAnalysis) => string;
  showStrengthBar?: boolean;
  showRequirements?: boolean;
  showFeedback?: boolean;
  requirementsLabel?: ReactNode;
  /** Spoken after a requirement, in the app's language. */
  metLabel?: string;
  unmetLabel?: string;
  ref?: Ref<ViewRef>;
}

function Segment({ active, color }: { active: boolean; color: string }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const fill = useSharedValue(active ? 1 : 0);
  useEffect(() => { fill.value = fadeTo(active ? 1 : 0, "normal", "swift", reduced); }, [active, reduced, fill]);
  const style = useAnimatedStyle(() => ({ opacity: fill.value }));
  return (
    <View style={{ flex: 1, height: STRENGTH.track, borderRadius: theme.radius.full, backgroundColor: theme.color.borderMuted, overflow: "hidden" }}>
      <Animated.View style={[{ flex: 1, backgroundColor: color }, style]} />
    </View>
  );
}

function Requirement({ label, met, spoken }: { label: string; met: boolean; spoken: string }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const check = useSharedValue(met ? 1 : 0);
  useEffect(() => { check.value = met ? springTo(1, "bud", reduced) : fadeTo(0, "fast"); }, [met, reduced, check]);
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, check.value), transform: [{ scale: 0.6 + 0.4 * check.value }] }));
  return (
    <View accessible accessibilityLabel={`${label}, ${spoken}`} style={{ flexDirection: "row", alignItems: "flex-start", gap: theme.space[2] }}>
      <View style={{
        width: STRENGTH.check, height: STRENGTH.check, marginTop: (theme.type("xs").lineHeight - STRENGTH.check) / 2,
        borderRadius: theme.radius.full, borderWidth: 1, borderColor: met ? theme.color.successSolid : theme.color.borderStrong,
        backgroundColor: met ? theme.color.successSolid : "transparent", alignItems: "center", justifyContent: "center",
      }}>
        <ContentStyleContext.Provider value={{ color: theme.color.onSuccess }}>
          <Animated.View style={style}><Icon icon={IconCheck} size={STRENGTH.checkIcon} stroke={3} /></Animated.View>
        </ContentStyleContext.Provider>
      </View>
      <BaseText style={[theme.type("xs"), { flexShrink: 1, color: met ? theme.color.text : theme.color.textMuted }]}>{label}</BaseText>
    </View>
  );
}

/** Shows how strong a password is: a five-step bar with its word, and optionally the rules and one line of advice. */
export function PasswordStrengthMeter({
  analysis, label = "Password strength", strengthFormatter, showStrengthBar = true, showRequirements = false, showFeedback = false,
  requirementsLabel, metLabel = "met", unmetLabel = "not met", style, ref, ...props
}: PasswordStrengthMeterProps) {
  const theme = useTheme();
  const paint = strengthPaint(theme, analysis.color);
  const word = strengthFormatter ? strengthFormatter(analysis) : analysis.label;
  const active = analysis.length === 0 ? 0 : Math.max(1, Math.min(STRENGTH.segments, Math.ceil(analysis.percent / (100 / STRENGTH.segments))));
  const small = theme.type("xs");
  const radius = useCorner(theme.radius.control);
  return (
    <View
      {...props}
      ref={ref}
      style={[
        { gap: theme.space[3] },
        showRequirements ? { padding: theme.space[3], borderRadius: radius, backgroundColor: theme.color.surfaceRaised } : null,
        style,
      ]}
    >
      {showRequirements ? (
        <View style={{ gap: theme.space[1.5] }}>
          {requirementsLabel ? <BaseText style={[theme.type("xs", "medium"), { color: theme.color.textMuted }]}>{requirementsLabel}</BaseText> : null}
          {analysis.requirements.map((item) => (
            <Requirement key={item.id} label={item.label} met={item.met} spoken={item.met ? metLabel : unmetLabel} />
          ))}
        </View>
      ) : null}
      {showStrengthBar ? (
        <View style={{ gap: theme.space[1] }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", gap: theme.space[2] }}>
            <BaseText aria-hidden importantForAccessibility="no" style={[small, { flexShrink: 1, color: theme.color.textMuted }]}>{label}</BaseText>
            <BaseText accessibilityLiveRegion="polite" aria-live="polite" style={[theme.type("xs", "medium"), { color: paint.text }]}>{word}</BaseText>
          </View>
          <View
            accessible
            role="progressbar"
            accessibilityLabel={label}
            accessibilityValue={{ min: 0, max: 100, now: analysis.percent, text: word }}
            style={{ flexDirection: "row", gap: theme.space[1] }}
          >
            {Array.from({ length: STRENGTH.segments }, (_, index) => <Segment key={index} active={index < active} color={paint.fill} />)}
          </View>
        </View>
      ) : null}
      {showFeedback ? <BaseText style={[small, { color: theme.color.textMuted }]}>{analysis.feedback}</BaseText> : null}
    </View>
  );
}

export interface PasswordInputProps extends Omit<InputProps, "type" | "secureTextEntry"> {
  /** The eye button. */
  revealable?: boolean;
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** On by default, for choosing a password. Turn it off for signing in. */
  showStrengthMeter?: boolean;
  showStrengthBar?: boolean;
  showRequirements?: boolean;
  showFeedback?: boolean;
  requirements?: PasswordRequirementConfig[];
  requirementsLabel?: ReactNode;
  strengthStandard?: PasswordStrengthStandard;
  /** Shortest acceptable password. It is judged by the meter; the input does not block shorter ones. */
  minLength?: number;
  strongLength?: number;
  strengthOptions?: PasswordStrengthOptions;
  strengthFormatter?: (analysis: PasswordStrengthAnalysis) => string;
  onStrengthChange?: (analysis: PasswordStrengthAnalysis) => void;
  strengthLabel?: string;
  strengthStyle?: StyleProp<ViewStyle>;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
  metLabel?: string;
  unmetLabel?: string;
  ref?: Ref<TextInputRef>;
}

/** A password field with an eye to show what was typed and a strength meter under it. */
export function PasswordInput({
  revealable = true, revealed, defaultRevealed = false, onRevealedChange, showStrengthMeter = true, showStrengthBar = true,
  showRequirements = false, showFeedback = false, requirements, requirementsLabel, strengthStandard, minLength, strongLength,
  strengthOptions, strengthFormatter, onStrengthChange, strengthLabel, strengthStyle, showPasswordLabel = "Show password",
  hidePasswordLabel = "Hide password", metLabel, unmetLabel, style, size, value, defaultValue, onChangeText, onSelectionChange, ref, ...props
}: PasswordInputProps) {
  const theme = useTheme();
  const [shown, setShown] = useControllableState({ value: revealed, defaultValue: defaultRevealed, onChange: onRevealedChange });
  const [own, setOwn] = useState(defaultValue ?? "");
  const { text, change } = trackedText(value, own, setOwn, onChangeText);
  const options = useMemo<PasswordStrengthOptions>(() => ({
    ...strengthOptions,
    standard: strengthStandard ?? strengthOptions?.standard ?? "standard",
    minLength: minLength ?? strengthOptions?.minLength,
    strongLength: strongLength ?? strengthOptions?.strongLength,
    requirements: requirements ?? strengthOptions?.requirements,
  }), [minLength, requirements, strengthOptions, strengthStandard, strongLength]);
  const analysis = useMemo(() => analyzePasswordStrength(text, options), [text, options]);
  const input = useRef<TextInputRef>(null);
  const caret = useRef<{ start: number; end: number } | null>(null);
  // Changing between dots and letters makes the platforms forget where the caret was, so it is put back.
  const reveal = () => {
    const held = input.current?.isFocused?.() ? caret.current : null;
    setShown(!shown);
    if (held) requestAnimationFrame(() => (input.current as { setSelection?: (start: number, end: number) => void } | null)?.setSelection?.(held.start, held.end));
  };
  const report = useEvent(onStrengthChange);
  useEffect(() => { report(analysis); }, [report, analysis]);

  return (
    <View style={[{ gap: theme.space[2] }, style]}>
      <InputShell size={size}>
        <Input
          {...props}
          type={showStrengthMeter ? "new-password" : "password"}
          secureTextEntry={!shown}
          // Android keyboards learn and suggest what is typed in a plain field. This kind tells them not to.
          keyboardType={shown && Platform.OS === "android" ? "visible-password" : props.keyboardType}
          ref={mergeRefs(input, ref)}
          onSelectionChange={composeHandlers(onSelectionChange, (event) => { caret.current = event.nativeEvent.selection; })}
          size={size}
          value={value}
          defaultValue={defaultValue}
          onChangeText={change}
        />
        {/* The name says what a press does, so there is no pressed state to contradict it. */}
        {revealable ? <InputAction label={shown ? hidePasswordLabel : showPasswordLabel} icon={shown ? IconEyeOff : IconEye} onPress={reveal} /> : null}
      </InputShell>
      {showStrengthMeter ? (
        <PasswordStrengthMeter
          analysis={analysis}
          label={strengthLabel}
          strengthFormatter={strengthFormatter}
          showStrengthBar={showStrengthBar}
          showRequirements={showRequirements}
          showFeedback={showFeedback}
          requirementsLabel={requirementsLabel}
          metLabel={metLabel}
          unmetLabel={unmetLabel}
          style={strengthStyle}
        />
      ) : null}
    </View>
  );
}
