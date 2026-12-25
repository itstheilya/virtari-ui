import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type GestureResponderEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import IconX from "@tabler/icons-react-native/IconX";
import { ContentStyleContext, controlText, readableText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, type PressState, type PressableProps } from "@virtari-packages/native-primitives";
import { fadeTo, springTo, useEvent, withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { CHIP_SIZES, chipPaint, type ChipAppearance, type ChipSize, type ChipVariant } from "./Chip.tokens";
import { ChipContext, useChip } from "./context";

export interface ChipProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild"> {
  /** What it means. */
  variant?: ChipVariant;
  size?: ChipSize;
  /** How loud it is. */
  appearance?: ChipAppearance;
  /** Makes the whole chip a button. On by itself when there is an `onPress`. */
  interactive?: boolean;
  /** Dims the chip and blocks it, its remove button included. */
  disabled?: boolean;
  /** Plays the chip in or out, for lists that add and remove chips. Unmount it in `onMotionEnd`. */
  motion?: "enter" | "exit";
  onMotionEnd?: (motion: "enter" | "exit") => void;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

const REST: PressState = { pressed: false, hovered: false, focusVisible: false };

export function Chip({
  variant = "default", size = "md", appearance = "soft", onPress, onLongPress, interactive = !!(onPress || onLongPress), disabled: isDisabled,
  motion, onMotionEnd, style, children, ref, ...props
}: ChipProps) {
  const theme = useTheme();
  const disabled = !!isDisabled;
  const metrics = CHIP_SIZES[size];
  const remove = useRef<{ label: string; run: () => void } | null>(null);
  const [removeLabel, setRemoveLabel] = useState<string | null>(null);
  const setRemove = useEvent((action: { label: string; run: () => void } | null) => {
    remove.current = action;
    setRemoveLabel(action?.label ?? null);
  });
  const words = readableText(children);
  const paint = useMemo(() => chipPaint(theme, variant, appearance, false, disabled), [theme, variant, appearance, disabled]);

  const chip = useMemo(() => ({ size, paint, disabled, interactive, words, setRemove }), [size, paint, disabled, interactive, words, setRemove]);
  const content = useMemo(() => ({ color: paint.ink, iconSize: metrics.icon, ownsIcons: true, text: theme.type(metrics.text, "medium") }), [paint.ink, metrics, theme]);
  const body = (
    <ChipContext.Provider value={chip}>
      <ContentStyleContext.Provider value={content}>{controlText(children, { style: styles.label })}</ContentStyleContext.Provider>
    </ChipContext.Provider>
  );
  const box = ({ pressed, hovered }: PressState): StyleProp<ViewStyle> => {
    const now = chipPaint(theme, variant, appearance, pressed || hovered, disabled);
    return [
      styles.root,
      {
        minHeight: theme.size[metrics.height],
        paddingHorizontal: theme.space[metrics.padding],
        gap: theme.space[metrics.gap],
        borderRadius: theme.radius.chip,
        backgroundColor: now.background,
        borderColor: now.border,
      },
      style,
    ];
  };

  const root = interactive ? (
    <Pressable
      accessibilityRole="button"
      {...(removeLabel ? {
        accessibilityActions: [{ name: "delete", label: removeLabel }],
        onAccessibilityAction: () => remove.current?.run(),
        ...removeKeys(() => remove.current?.run()),
      } : null)}
      {...props}
      ref={ref}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      scale="chip"
      light={paint.ink}
      radius={theme.radius.chip}
      style={box}
    >
      {body}
    </Pressable>
  ) : <View {...props as object} ref={ref} style={box(REST)}>{body}</View>;

  return motion ? <ChipMotion motion={motion} onEnd={onMotionEnd}>{root}</ChipMotion> : root;
}

const removeKeys = (run: () => void): object | null => (Platform.OS !== "web" ? null : {
  onKeyDown: (event: { key: string; preventDefault(): void }) => {
    if (event.key !== "Delete" && event.key !== "Backspace") return;
    event.preventDefault();
    run();
  },
});

function ChipMotion({ motion, onEnd, children }: { motion: "enter" | "exit"; onEnd?: (motion: "enter" | "exit") => void; children: ReactNode }) {
  const reduced = useReducedMotion();
  const scale = useSharedValue(motion === "enter" && !reduced ? 0.6 : 1);
  const opacity = useSharedValue(motion === "enter" ? 0 : 1);
  const end = useEvent(onEnd);
  useEffect(() => {
    const entering = motion === "enter";
    const done = (finished?: boolean) => {
      "worklet";
      if (finished) scheduleOnRN(end, motion);
    };
    if (!reduced) scale.value = entering ? springTo(1, "bud") : fadeTo(0.8, 160, "inOut");
    opacity.value = entering ? fadeTo(1, "normal", "swift", reduced, done) : fadeTo(0, 160, "inOut", reduced, done);
  }, [motion, reduced, scale, opacity, end]);
  const animated = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: scale.value }] }));
  return <Animated.View pointerEvents={motion === "exit" ? "none" : "auto"} style={[styles.motion, animated]}>{children}</Animated.View>;
}

export interface ChipIconProps extends ViewProps {
  ref?: Ref<ViewRef>;
}

/** An icon, or a picture that fills the slot, before the label. Decoration: a reader skips it. */
export function ChipIcon({ style, children, ref, ...props }: ChipIconProps) {
  const theme = useTheme();
  const { size, paint } = useChip("ChipIcon");
  const icon = CHIP_SIZES[size].icon;
  const value = useMemo(() => ({ color: paint.icon, iconSize: icon, ownsIcons: true }), [paint.icon, icon]);
  return (
    <View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      {...props}
      ref={ref}
      style={[styles.icon, { width: icon, height: icon, borderRadius: theme.radius.full, marginStart: -theme.space[1] }, style]}
    >
      <ContentStyleContext.Provider value={value}>{children}</ContentStyleContext.Provider>
    </View>
  );
}

export interface ChipLabelProps extends ViewProps {
  ref?: Ref<ViewRef>;
}

/** The words. Only needed next to other parts, and it keeps to one line. */
export function ChipLabel({ style, children, ref, ...props }: ChipLabelProps) {
  return <View {...props} ref={ref} style={[styles.labelBox, style]}>{controlText(children, { numberOfLines: 1 })}</View>;
}

export interface ChipRemoveProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "asChild" | "onPress"> {
  onPress?: (event?: GestureResponderEvent) => void;
  style?: StyleProp<ViewStyle>;
  /** Replaces the cross. */
  children?: ReactNode;
}

/** Removes the chip. Its name is "Remove" and the chip's words unless `accessibilityLabel` is given. */
export function ChipRemove({ onPress, disabled: ownDisabled, accessibilityLabel, style, children, ...props }: ChipRemoveProps) {
  const theme = useTheme();
  const chip = useChip("ChipRemove");
  const metrics = CHIP_SIZES[chip.size];
  const cross = useMemo(() => ({ color: chip.paint.ink, iconSize: metrics.cross, ownsIcons: true }), [chip.paint.ink, metrics]);
  const disabled = chip.disabled || !!ownDisabled;
  const label = accessibilityLabel ?? `Remove ${chip.words}`.trim();
  const run = useEvent(() => onPress?.());
  const { interactive, setRemove } = chip;
  useEffect(() => {
    if (!interactive || disabled) return;
    setRemove({ label, run });
    return () => { setRemove(null); };
  }, [interactive, disabled, label, run, setRemove]);
  return (
    <Pressable
      {...(interactive ? { "aria-hidden": true, tabIndex: -1 as const } : { accessibilityRole: "button" as const, accessibilityLabel: label })}
      {...props}
      disabled={disabled}
      onPress={onPress}
      scale="icon"
      radius={theme.radius.full}
      style={({ pressed, hovered }) => [
        styles.icon,
        { width: metrics.remove, height: metrics.remove, marginEnd: -theme.space[1], backgroundColor: pressed || hovered ? withAlpha(chip.paint.ink, 0.2) : "transparent" },
        style,
      ]}
    >
      <ContentStyleContext.Provider value={cross}>{children ?? <Icon icon={IconX} stroke={2.5} />}</ContentStyleContext.Provider>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexShrink: 1, maxWidth: "100%", borderWidth: 1 },
  motion: { flexDirection: "row", flexShrink: 1, maxWidth: "100%" },
  label: { flexShrink: 1 },
  labelBox: { flexShrink: 1 },
  icon: { alignItems: "center", justifyContent: "center", overflow: "hidden", flexShrink: 0 },
});
