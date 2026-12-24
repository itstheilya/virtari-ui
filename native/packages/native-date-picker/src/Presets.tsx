import { useEffect, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { controlText, readableText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { springTo, type ViewRef } from "@virtari-packages/native-utils";
import { PRESET_RADIO } from "./DatePicker.tokens";
import type { DateRange, DateValue } from "./date-utils";

export interface DatePickerPreset {
  id: string;
  label: ReactNode;
  value: DateValue;
  description?: ReactNode;
}

export interface DateRangePickerPreset {
  id: string;
  label: ReactNode;
  value: DateRange;
  description?: ReactNode;
}

export interface DatePickerPresetsProps {
  presets: DatePickerPreset[];
  value?: DateValue | null;
  onSelect: (value: DateValue) => void;
  /** Name of the group, for screen readers. */
  label?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

export interface DateRangePickerPresetsProps {
  presets: DateRangePickerPreset[];
  value?: DateRange | null;
  onSelect: (value: DateRange) => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const sameDay = (a: DateValue, b: DateValue) => a.calendar.identifier === b.calendar.identifier ? a.year === b.year && a.month === b.month && a.day === b.day : a.toString().slice(0, 10) === b.toString().slice(0, 10);

/** One-tap dates, as a radio group. */
export function DatePickerPresets({ presets, value, onSelect, label = "Quick select", style, ref }: DatePickerPresetsProps) {
  const selected = value ? presets.find((preset) => sameDay(value, preset.value))?.id : undefined;
  return <PresetList ref={ref} label={label} style={style} items={presets} selected={selected} onSelect={(id) => { const preset = presets.find((item) => item.id === id); if (preset) onSelect(preset.value); }} />;
}

/** One-tap ranges, as a radio group. */
export function DateRangePickerPresets({ presets, value, onSelect, label = "Quick select", style, ref }: DateRangePickerPresetsProps) {
  const selected = value ? presets.find((preset) => sameDay(value.start, preset.value.start) && sameDay(value.end, preset.value.end))?.id : undefined;
  return <PresetList ref={ref} label={label} style={style} items={presets} selected={selected} onSelect={(id) => { const preset = presets.find((item) => item.id === id); if (preset) onSelect(preset.value); }} />;
}

interface ListProps {
  items: Array<{ id: string; label: ReactNode; description?: ReactNode }>;
  selected: string | undefined;
  onSelect: (id: string) => void;
  label: string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

function PresetList({ items, selected, onSelect, label, style, ref }: ListProps) {
  const theme = useTheme();
  return (
    <View ref={ref} accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.list, style]}>
      {items.map((item) => {
        const on = item.id === selected;
        return (
          <Pressable
            key={item.id}
            accessibilityRole="radio"
            accessibilityLabel={[readableText(item.label), readableText(item.description)].filter(Boolean).join(", ")}
            accessibilityState={{ checked: on }}
            radius={theme.radius.controlAction}
            ringInset
            onPress={() => onSelect(item.id)}
            style={(state) => [
              styles.row,
              { minHeight: theme.size.md, gap: theme.spacing.gapRelated, paddingHorizontal: theme.space[2], paddingVertical: theme.space[2], backgroundColor: state.pressed || state.hovered ? theme.color.bgMuted : "transparent" },
            ]}
          >
            <View style={[styles.radio, { width: PRESET_RADIO.size, height: PRESET_RADIO.size, borderRadius: PRESET_RADIO.size / 2, borderWidth: PRESET_RADIO.line, borderColor: on ? theme.color.primarySolid : theme.color.borderInput }]}>
              <Dot on={on} color={theme.color.primarySolid} />
            </View>
            <View style={styles.words}>
              {controlText(item.label, { style: [theme.type("base", on ? "medium" : "normal"), { color: theme.color.text }] })}
              {item.description ? controlText(item.description, { style: [theme.type("sm"), { color: theme.color.textMuted }] }) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function Dot({ on, color }: { on: boolean; color: string }) {
  const reduced = useReducedMotion();
  const grown = useSharedValue(on ? 1 : 0);
  useEffect(() => { grown.value = on ? springTo(1, "bud", reduced) : springTo(0, "quick", reduced); }, [on, reduced, grown]);
  const growing = useAnimatedStyle(() => ({ transform: [{ scale: grown.value }] }));
  return <Animated.View style={[{ width: PRESET_RADIO.dot, height: PRESET_RADIO.dot, borderRadius: PRESET_RADIO.dot / 2, backgroundColor: color }, growing]} />;
}

const styles = StyleSheet.create({
  list: { alignSelf: "stretch" },
  row: { flexDirection: "row", alignItems: "center" },
  radio: { alignItems: "center", justifyContent: "center" },
  words: { flexShrink: 1 },
});
