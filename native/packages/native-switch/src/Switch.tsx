import { useCallback, useEffect, useRef } from "react";
import { Platform, StyleSheet, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { interpolateColor, useAnimatedStyle, useDerivedValue, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useDirection, useFieldControl, useGlassLens, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { GlassDrop, useAxisGate } from "@virtari-packages/native-travel";
import { composeHandlers, fadeTo, rubberBand, springTo, useControllableState, useEvent } from "@virtari-packages/native-utils";
import { GLIDE, HELD, LENS, OVERPULL, SWITCH_GAP, switchGeometry, switchLens, switchPaint, type SwitchSize } from "./Switch.tokens";

export interface SwitchProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "asChild" | "style"> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: SwitchSize;
  /** The knob can be dragged. Default true. */
  dragEnabled?: boolean;
  invalid?: boolean;
  readOnly?: boolean;
  required?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** A setting that takes effect at once. Tap it, or drag the knob. */
export function Switch({
  checked: given, defaultChecked = false, onCheckedChange, size = "md", dragEnabled = true, invalid, readOnly, required, disabled,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, onPress, onPressIn, onPressOut, style, ...props
}: SwitchProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const sign = useDirection() === "rtl" ? -1 : 1;
  const field = useFieldControl({ accessibilityLabel, accessibilityLabelledBy, accessibilityHint, invalid, readOnly, required, disabled });
  const [checked, setChecked] = useControllableState({ value: given, defaultValue: defaultChecked, onChange: onCheckedChange });
  const geometry = switchGeometry(theme, size);
  const { width, height, knob } = geometry;
  // In a mode with a lens the held knob is a drop of clear glass, and so is one on its way across.
  const lensed = useGlassLens() !== null && !reduced;
  const travel = width - knob - SWITCH_GAP * 2;
  const paint = switchPaint(theme);

  /** 0 is off and 1 is on, whichever way the page reads. */
  const at = useSharedValue(checked ? 1 : 0);
  const finger = useSharedValue(0);
  const from = useSharedValue(0);
  const start = useSharedValue(0);
  const moved = useSharedValue(0);
  /** What the knob still has to make up when it is picked up, so it never jumps. */
  const lag = useSharedValue(0);
  const dragging = useSharedValue(false);
  const pressed = useSharedValue(false);
  const place = useDerivedValue(() => (dragging.value ? finger.value + lag.value : at.value));
  /** Where it is going, for a knob that crosses by itself. */
  const goal = useSharedValue(checked ? 1 : 0);
  const held = useDerivedValue(() => {
    const crossing = lensed && !dragging.value && Math.abs(at.value - goal.value) > LENS.landed;
    return springTo(dragging.value || pressed.value || crossing ? 1 : 0, "press", reduced);
  });
  const lit = useDerivedValue(() => fadeTo(place.value >= 0.5 ? 1 : 0, "normal", "out", reduced));

  const latest = useRef(checked);
  latest.current = checked;
  const settle = useCallback(() => {
    goal.value = latest.current ? 1 : 0;
    at.value = springTo(latest.current ? 1 : 0, "slide", reduced);
  }, [at, goal, reduced]);
  const mounted = useRef(false);
  useEffect(() => {
    if (mounted.current) settle();
    mounted.current = true;
  }, [checked, settle]);

  const dragged = useRef(false);
  const onDrag = useCallback(() => { dragged.current = true; }, []);
  const commit = useEvent((next: boolean) => {
    const changes = next !== checked;
    setChecked(next);
    // A controlled switch may keep its value. Then the knob goes back.
    if (changes) requestAnimationFrame(() => { if (latest.current !== next) settle(); });
    // Browsers report a press when a drag that began on the switch ends.
    setTimeout(() => { dragged.current = false; }, 50);
  });

  const locked = field.disabled || field.readOnly;
  const gate = useAxisGate();
  const gesture = usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: "pan-y",
    enabled: dragEnabled && !locked,
    manualActivation: true,
    onTouchesDown: gate.onTouchesDown,
    onTouchesMove: gate.onTouchesMove,
    // Measured from here, because platforms disagree on whether a translation counts the slop.
    onBegin: (event) => { "worklet"; start.value = event.x; },
    onActivate: (event) => {
      "worklet";
      from.value = Math.min(1, Math.max(0, at.value));
      finger.value = from.value + ((event.x - start.value) * sign) / travel;
      lag.value = from.value - finger.value;
      lag.value = springTo(0, "drag", reduced);
      moved.value = performance.now();
      dragging.value = true;
      scheduleOnRN(onDrag);
    },
    onUpdate: (event) => {
      "worklet";
      moved.value = performance.now();
      const wanted = from.value + ((event.x - start.value) * sign) / travel;
      const kept = Math.min(1, Math.max(0, wanted));
      finger.value = kept + (reduced ? 0 : rubberBand((wanted - kept) * travel, OVERPULL) / travel);
    },
    onDeactivate: (event) => {
      "worklet";
      // A finger that stopped before letting go has no speed, whatever the platform still reports.
      const speed = performance.now() - moved.value > 80 ? 0 : event.velocityX * sign;
      const next = (event.canceled ? from.value : finger.value + (speed * GLIDE) / travel) >= 0.5;
      at.value = finger.value + lag.value;
      dragging.value = false;
      goal.value = next ? 1 : 0;
      at.value = springTo(next ? 1 : 0, "slide", reduced, Math.max(-8, Math.min(8, speed / travel)));
      scheduleOnRN(commit, next);
    },
  });

  const limit = OVERPULL / travel;
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(lit.value, [0, 1], [paint.off, paint.on]) }));
  const moving = useAnimatedStyle(() => {
    const shown = Math.max(-limit, Math.min(1 + limit, place.value));
    const at = { translateX: SWITCH_GAP + (sign === 1 ? shown : 1 - shown) * travel };
    // The lens grows by its own amounts, so the box that carries it only moves.
    return { transform: lensed ? [at] : [at, { scaleX: 1 + held.value * HELD.x }, { scaleY: 1 + held.value * HELD.y }] };
  });
  /** The lifted shadow comes as the knob is held. Under a lens it is the white knob that goes, and comes back as it is let go. */
  const lifted = useAnimatedStyle(() => {
    const up = Math.min(1, Math.max(0, held.value));
    return { opacity: lensed ? 1 - up : up };
  });
  const round: ViewStyle = { width: knob, height: knob, borderRadius: knob / 2 };

  return (
    <GestureDetector gesture={gesture} touchAction="pan-y">
      <Pressable
        accessibilityRole="switch"
        {...props}
        {...field.accessibilityProps}
        {...(Platform.OS === "web" ? { "aria-invalid": field.invalid || undefined, "aria-readonly": field.readOnly || undefined, "aria-required": field.required || undefined } : null)}
        aria-checked={checked}
        disabled={field.disabled}
        radius={height / 2}
        onPressIn={composeHandlers(onPressIn, () => { pressed.value = !field.readOnly; })}
        onPressOut={composeHandlers(onPressOut, () => { pressed.value = false; })}
        onPress={(event: GestureResponderEvent) => {
          if (dragged.current) return;
          onPress?.(event);
          if (!event?.defaultPrevented && !field.readOnly) setChecked((now) => !now);
        }}
        style={[styles.root, { width, height }, field.disabled ? { opacity: theme.opacity.disabled } : null, style]}
      >
        <Animated.View
          pointerEvents="none"
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: height / 2, direction: "ltr" },
            field.invalid ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: theme.focusRing.offset, outlineColor: theme.color.ringError } : null,
            track,
          ]}
        >
          {lensed ? (
            <Animated.View style={[styles.knob, round, { top: SWITCH_GAP }, moving]}>
              <Animated.View style={[StyleSheet.absoluteFill, round, { backgroundColor: paint.knob, boxShadow: paint.rest }, lifted]} />
              <GlassDrop lift={held} radius={knob / 2} width={knob} height={knob} growth={switchLens(geometry)} />
            </Animated.View>
          ) : (
            <Animated.View style={[styles.knob, round, { top: SWITCH_GAP, backgroundColor: paint.knob, boxShadow: paint.rest }, moving]}>
              <Animated.View style={[StyleSheet.absoluteFill, round, { boxShadow: paint.lifted }, lifted]} />
            </Animated.View>
          )}
        </Animated.View>
      </Pressable>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  root: { flexShrink: 0 },
  knob: { position: "absolute", left: 0 },
});
