import { StyleSheet, View } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { BaseText, ControlGlass, glassSelection, innerRadius, useControlGlass, useTheme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { TravelDrop, useTravel } from "@virtari-packages/native-travel";

export interface SegmentsProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  disabled?: boolean;
  onChange: (value: T) => void;
}

/** The web's small selects, as a row a finger can press or drag. */
export function Segments<T extends string>({ label, value, options, disabled = false, onChange }: SegmentsProps<T>) {
  const theme = useTheme();
  const travel = useTravel({ value, onSelect: (next) => onChange(next as T), draggable: !disabled });
  const glass = useControlGlass();
  const selection = glass ? glassSelection(theme) : null;
  const inset = theme.space[1];
  const track = Math.min(glass ? theme.radius.full : theme.radius.segmented, theme.size.xs / 2);
  const radius = innerRadius(track, inset);
  const over = travel.hot ?? value;
  return (
    <View role="radiogroup" aria-label={label} style={{ backgroundColor: glass ? "transparent" : theme.color.bgMuted, borderRadius: track, padding: inset }}>
      {glass ? <ControlGlass radius={track} dye={selection?.track} /> : null}
      <GestureDetector gesture={travel.gesture} touchAction="pan-y">
        <View style={styles.row}>
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { direction: "ltr" }]}>
            <Animated.View style={[{ borderRadius: radius }, selection ? { backgroundColor: selection.fill, boxShadow: selection.shadow } : { backgroundColor: theme.isDark ? theme.palette.neutral[6] : theme.color.surface, boxShadow: theme.shadow.xs }, travel.indicatorStyle]} />
          </View>
          {options.map((option) => {
            const selected = option.value === value;
            const lit = over === option.value;
            return (
              <Pressable
                key={option.value}
                role="radio"
                aria-checked={selected}
                accessibilityState={{ checked: selected }}
                disabled={disabled}
                radius={radius}
                ringInset
                onLayout={travel.onItemLayout(option.value)}
                onPress={travel.onItemPress(option.value)}
                style={[styles.item, { minHeight: theme.size.xs - inset, paddingHorizontal: theme.space[1] }]}
              >
                <BaseText numberOfLines={1} style={[theme.type("xs", "medium"), { color: lit ? selection?.ink ?? theme.color.text : selection?.quietInk ?? theme.color.textMuted }]}>{option.label}</BaseText>
              </Pressable>
            );
          })}
          <TravelDrop travel={travel} radius={radius} />
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row" },
  item: { flexGrow: 1, flexBasis: 0, alignItems: "center", justifyContent: "center" },
});
