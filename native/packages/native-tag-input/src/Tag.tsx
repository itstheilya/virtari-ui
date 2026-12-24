import { useEffect, useRef } from "react";
import { StyleSheet } from "react-native";
import Animated, { FadeOut, LinearTransition, ReduceMotion, useAnimatedStyle, useSharedValue, withSequence } from "react-native-reanimated";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { SPRINGS, fadeTo, springTo } from "@virtari-packages/native-utils";
import { TAG_EXIT, type TAG_INPUT_SIZES } from "./TagInput.tokens";

/* The others slide to their new place, and a removed tag fades where it stood. */
const travel = LinearTransition.springify().mass(1).stiffness(SPRINGS.slide.stiffness!).damping(SPRINGS.slide.damping!).reduceMotion(ReduceMotion.Never);
const leave = FadeOut.duration(TAG_EXIT).reduceMotion(ReduceMotion.Never);

export interface TagProps {
  tag: string;
  metrics: (typeof TAG_INPUT_SIZES)["md"];
  height: number;
  /** Lands with a spring. False for the tags a field starts with. */
  arriving: boolean;
  /** Changes when this tag was typed again, to point it out. */
  pulse: number;
  disabled: boolean;
  removeLabel: string;
  onRemove?: () => void;
}

export function Tag({ tag, metrics, height, arriving, pulse, disabled, removeLabel, onRemove }: TagProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const enter = arriving && !reduced;
  const size = useSharedValue(enter ? 0.6 : 1);
  const opacity = useSharedValue(enter ? 0 : 1);
  useEffect(() => {
    if (!enter) return;
    size.value = springTo(1, "bud");
    opacity.value = fadeTo(1, 140, "out");
  // Only the first render of a tag is an arrival.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const pulsed = useRef(pulse);
  useEffect(() => {
    if (pulse !== pulsed.current && !reduced) size.value = withSequence(springTo(1.08, "drag"), springTo(1, "gel"));
    pulsed.current = pulse;
  }, [pulse, reduced, size]);
  const land = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: size.value }] }));

  const ink = disabled ? theme.color.textDisabled : theme.color.text;
  return (
    <Animated.View layout={reduced ? undefined : travel} exiting={reduced ? undefined : leave} style={styles.place}>
      <Animated.View
        style={[
          styles.tag,
          {
            minHeight: height,
            borderRadius: theme.radius.chip,
            backgroundColor: disabled ? "transparent" : theme.color.surfaceContainerHigh,
            borderColor: disabled ? theme.color.borderDisabled : theme.color.border,
            paddingStart: theme.space[metrics.chipPad],
            paddingEnd: onRemove ? 0 : theme.space[metrics.chipPad],
          },
          land,
        ]}
      >
        <BaseText numberOfLines={1} style={[theme.type(metrics.text, "medium"), styles.label, { color: ink }]}>{tag}</BaseText>
        {onRemove ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={removeLabel}
            onPress={onRemove}
            radius={theme.radius.chip}
            ringInset
            scale="icon"
            // Stops halfway to the next tag, so neighbours never share a touch.
            hitSlop={{ top: metrics.pad, bottom: metrics.pad, right: metrics.pad / 2, left: metrics.pad }}
            style={({ pressed, hovered }) => [styles.remove, { width: height, minHeight: height - 2, backgroundColor: pressed ? theme.color.pressed : hovered ? theme.color.hover : "transparent" }]}
          >
            <Icon icon={IconX} size={metrics.icon} color="muted" stroke={2} />
          </Pressable>
        ) : null}
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  place: { maxWidth: "100%" },
  tag: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  label: { flexShrink: 1 },
  remove: { alignItems: "center", justifyContent: "center" },
});
