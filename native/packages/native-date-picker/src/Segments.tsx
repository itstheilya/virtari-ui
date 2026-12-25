import { useRef, useState, type ReactNode } from "react";
import { StyleSheet, TextInput, View, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import IconAlertCircle from "@tabler/icons-react-native/IconAlertCircle";
import { BaseText, controlText, directionProps, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import type { TextInputRef } from "@virtari-packages/native-utils";
import type { Segment, SegmentLabels, SegmentType } from "./segments";
import { toLatinDigits } from "./i18n";

export interface FieldShellProps {
  label?: ReactNode;
  description?: ReactNode;
  errorMessage?: ReactNode;
  invalid: boolean;
  required: boolean;
  disabled: boolean;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Label above, help and error below. The error is announced politely and carries an icon, so it is not color alone. */
export function FieldShell({ label, description, errorMessage, invalid, required, disabled, style, children }: FieldShellProps) {
  const theme = useTheme();
  const { color } = theme;
  return (
    <View style={[{ gap: theme.spacing.labelGap }, style]}>
      {label ? (
        <View style={styles.label}>
          {controlText(label, { style: [theme.type("sm", "medium"), { color: disabled ? color.textDisabled : color.text }] })}
          {required ? <BaseText aria-hidden style={[theme.type("sm", "medium"), { color: color.dangerText }]}> *</BaseText> : null}
        </View>
      ) : null}
      {children}
      {description ? controlText(description, { style: [theme.type("sm"), { color: color.textMuted }] }) : null}
      {invalid && errorMessage ? (
        <View accessibilityLiveRegion="polite" style={[styles.error, { gap: theme.spacing.gapIconCompact }]}>
          <Icon icon={IconAlertCircle} size="sm" color="danger" style={{ marginTop: theme.space[0.5] }} />
          {controlText(errorMessage, { style: [theme.type("sm"), styles.grow, { color: color.dangerText }] })}
        </View>
      ) : null}
    </View>
  );
}

export interface SegmentedInputProps {
  segments: Segment[];
  onSet: (type: SegmentType, value: number | null) => void;
  labels: SegmentLabels;
  /** Spoken before each segment's own name. */
  name?: string;
  hint?: string;
  text: StyleProp<TextStyle>;
  disabled: boolean;
  readOnly: boolean;
  onFocusChange: (focused: boolean) => void;
}

const SENTINEL = " ";

/**
 * Segments that are tapped and typed into with the number pad, or stepped by a
 * screen reader. One hidden input takes the keys for whichever segment is active.
 */
export function SegmentedInput({ segments, onSet, labels, name, hint, text, disabled, readOnly, onFocusChange }: SegmentedInputProps) {
  const theme = useTheme();
  const input = useRef<TextInputRef>(null);
  const [active, setActive] = useState<number | null>(null);
  const typed = useRef("");
  const editable = segments.map((segment, index) => (segment.type !== "literal" && segment.type !== "dayPeriod" ? index : -1)).filter((index) => index >= 0);
  const locked = disabled || readOnly;

  const move = (to: number | null) => {
    typed.current = "";
    setActive(to);
  };
  const neighbour = (by: 1 | -1) => (active === null ? undefined : editable[editable.indexOf(active) + by]);
  const step = (index: number, by: number) => {
    const segment = segments[index];
    if (!segment || segment.type === "literal" || locked) return;
    typed.current = "";
    const span = segment.max - segment.min + 1;
    const next = segment.value === null ? segment.seed : segment.min + ((segment.value - segment.min + by + span) % span);
    onSet(segment.type, next);
  };
  const type = (digit: string) => {
    const segment = active === null ? undefined : segments[active];
    if (!segment || segment.type === "literal") return;
    let entry = typed.current + digit, value = Number(entry);
    if (value > segment.typeMax) { entry = digit; value = Number(digit); }
    typed.current = entry;
    if (value >= segment.min && value <= segment.typeMax) onSet(segment.type, value);
    if (entry.length >= segment.digits || value * 10 > segment.typeMax) {
      const next = neighbour(1);
      if (next !== undefined) move(next);
      else typed.current = "";
    }
  };
  const erase = () => {
    const segment = active === null ? undefined : segments[active];
    if (!segment || segment.type === "literal") return;
    typed.current = "";
    if (segment.value !== null) { onSet(segment.type, null); return; }
    const previous = neighbour(-1);
    if (previous !== undefined) move(previous);
  };

  return (
    <View {...directionProps("ltr")} style={[styles.segments, LTR]}>
      {segments.map((segment, index) => {
        if (segment.type === "literal") {
          return <BaseText key={index} aria-hidden importantForAccessibility="no" style={[text, { color: theme.color.textMuted }]}>{segment.text}</BaseText>;
        }
        const type_ = segment.type;
        const on = active === index;
        const period = type_ === "dayPeriod";
        return (
          <Pressable
            key={index}
            accessibilityRole="adjustable"
            accessibilityLabel={name ? `${name}, ${labels[type_]}` : labels[type_]}
            accessibilityHint={hint}
            accessibilityValue={{ text: segment.placeholder ? labels.empty : segment.text }}
            aria-valuetext={segment.placeholder ? labels.empty : segment.text}
            accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
            onAccessibilityAction={(event) => {
              if (event.nativeEvent.actionName === "increment") step(index, 1);
              if (event.nativeEvent.actionName === "decrement") step(index, -1);
            }}
            disabled={disabled}
            radius={theme.radius.dateSegment}
            ring={false}
            hitSlop={{ top: 10, bottom: 10, left: 2, right: 2 }}
            onPress={() => {
              if (locked) return;
              if (period) { onSet("dayPeriod", segment.value === 1 ? 0 : 1); return; }
              move(index);
              input.current?.focus();
            }}
            style={[styles.segment, { paddingHorizontal: theme.space[0.5], backgroundColor: on ? theme.color.selectionBg : "transparent" }]}
          >
            <BaseText style={[text, styles.figures, { color: on ? theme.color.selectionText : segment.placeholder ? theme.color.textPlaceholder : disabled ? theme.color.textDisabled : theme.color.text }]}>
              {segment.text}
            </BaseText>
          </Pressable>
        );
      })}
      <TextInput
        ref={input}
        testID="segment-keys"
        value={SENTINEL}
        editable={!locked}
        keyboardType="number-pad"
        inputMode="numeric"
        caretHidden
        contextMenuHidden
        autoCorrect={false}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        aria-hidden
        tabIndex={-1}
        style={styles.input}
        onFocus={() => onFocusChange(true)}
        onBlur={() => { move(null); onFocusChange(false); }}
        onChangeText={(value) => {
          if (value.length < SENTINEL.length) { erase(); return; }
          for (const digit of toLatinDigits(value)) type(digit);
        }}
        onKeyPress={(event) => {
          const { key } = event.nativeEvent;
          if (active === null) return;
          if (key === "ArrowUp") step(active, 1);
          else if (key === "ArrowDown") step(active, -1);
          else if (key === "ArrowRight" || key === "ArrowLeft") {
            const next = neighbour(key === "ArrowRight" ? 1 : -1);
            if (next !== undefined) move(next);
          }
        }}
      />
    </View>
  );
}

/** The same row, for a trigger that opens a sheet instead of taking keys. */
export function StaticSegments({ segments, text, disabled }: { segments: Segment[]; text: StyleProp<TextStyle>; disabled: boolean }) {
  const theme = useTheme();
  return (
    <View {...directionProps("ltr")} aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.segments, LTR]}>
      {segments.map((segment, index) => (
        <BaseText
          key={index}
          style={[text, styles.figures, { color: disabled ? theme.color.textDisabled : segment.type === "literal" ? theme.color.textMuted : segment.placeholder ? theme.color.textPlaceholder : theme.color.text }]}
        >
          {segment.text}
        </BaseText>
      ))}
    </View>
  );
}

// Digits and their separators run left to right in every script.
const LTR = { direction: "ltr" } as const;

const styles = StyleSheet.create({
  label: { flexDirection: "row" },
  error: { flexDirection: "row", alignItems: "flex-start" },
  grow: { flexShrink: 1 },
  segments: { flexDirection: "row", alignItems: "center", flexShrink: 1, flexWrap: "wrap" },
  segment: { alignItems: "center", justifyContent: "center" },
  figures: { fontVariant: ["tabular-nums"] },
  input: { position: "absolute", width: 1, height: 1, opacity: 0, padding: 0 },
});
