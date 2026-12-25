import type { ReactNode, Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import IconCalendar from "@tabler/icons-react-native/IconCalendar";
import { BaseText, ControlGlass, GlassInk, useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, useFieldGlass } from "@virtari-packages/native-primitives";
import type { ViewRef } from "@virtari-packages/native-utils";
import { FIELD_SIZES, dateFieldFrame, dateFieldGlass, type DatePickerAppearance, type DatePickerSize } from "./DatePicker.tokens";

export interface PickerTriggerProps {
  name?: string;
  hint?: string;
  /** What is chosen, in full, for a screen reader. */
  spoken: string;
  open: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  size: DatePickerSize;
  appearance: DatePickerAppearance;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
  ref?: Ref<ViewRef>;
}

/** The field a picker shows on the page. It is one button: the date is chosen in the sheet, not typed here. */
export function PickerTrigger({ name, hint, spoken, open, disabled, readOnly, invalid, size, appearance, onPress, style, children, ref }: PickerTriggerProps) {
  const theme = useTheme();
  const glass = dateFieldGlass(useFieldGlass(disabled), appearance);
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={name}
      accessibilityHint={hint}
      accessibilityValue={{ text: spoken }}
      accessibilityState={{ expanded: open }}
      disabled={disabled || readOnly}
      scale="wide"
      radius={theme.radius.dateField}
      under={glass ? <ControlGlass radius={Math.min(theme.radius.dateField, theme.size[size] / 2)} /> : null}
      ring={invalid ? theme.color.ringError : undefined}
      onPress={onPress}
      style={(state) => [
        styles.trigger,
        { minHeight: theme.size[size], paddingHorizontal: theme.spacing.controlPaddingInline, paddingVertical: theme.space[1], gap: theme.spacing.gapIcon },
        dateFieldFrame(theme, appearance, { focused: open, hovered: state.hovered || state.pressed, disabled, readOnly, status: invalid ? "error" : undefined, radius: theme.radius.dateField, glass }),
        style,
      ]}
    >
      <GlassInk on={glass}>
        <View style={styles.value}>{children}</View>
        <Icon icon={IconCalendar} size={FIELD_SIZES[size].icon} color={disabled ? "disabled" : "muted"} />
      </GlassInk>
    </Pressable>
  );
}

/** A named time inside the sheet. Pressing it turns the sheet to the wheels. */
export function TimeRow({ label, value, disabled, onPress }: { label: string; value: string; disabled?: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <View style={[styles.time, { gap: theme.spacing.gapRelated }]}>
      <BaseText aria-hidden importantForAccessibility="no" style={[theme.type("base", "medium"), styles.grow, { color: theme.color.text }]}>{label}</BaseText>
      <Button variant="soft" color="contrast" size="sm" disabled={disabled} accessibilityLabel={`${label}, ${value}`} onPress={onPress}>{value}</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  trigger: { flexDirection: "row", alignItems: "center" },
  value: { flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  time: { flexDirection: "row", alignItems: "center", alignSelf: "stretch" },
  grow: { flex: 1 },
});
