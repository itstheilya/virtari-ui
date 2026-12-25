import { useMemo, useState, type ReactNode } from "react";
import { Platform, StyleSheet, View, type FocusEvent, type ViewStyle } from "react-native";
import Animated, { useAnimatedReaction, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, type SharedValue } from "react-native-reanimated";
import { ContentStyleContext, controlText, useGlassLens, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { GlassDrop } from "@virtari-packages/native-primitives";
import { SPRINGS, fadeTo, springTo } from "@virtari-packages/native-utils";
import { LENS, STRETCH, STRETCH_PER_SPEED, SWELL, sliderPaint } from "./Slider.tokens";

export interface SliderThumbProps {
  index: number;
  places: SharedValue<number[]>;
  held: SharedValue<number>;
  span: SharedValue<number>;
  vertical: boolean;
  area: number;
  size: number;
  bubble: ReactNode;
  value: number;
  bounds: [number, number];
  text: string;
  label?: string;
  labelledBy?: string | string[];
  hint?: string;
  disabled: boolean;
  readOnly: boolean;
  /** Left arrow raises the value. */
  reversed: boolean;
  /** Up arrow lowers the value of a vertical slider. */
  inverted: boolean;
  step: number;
  readerStep: number;
  ends: [number, number];
  moveTo: (index: number, value: number) => void;
}

/** Widest bubble of a vertical slider. */
const BUBBLE_ROOM = 76;
const actions = [{ name: "increment" }, { name: "decrement" }];

export function SliderThumb({ index, places, held, span, vertical, area, size, bubble, value, bounds, text, label, labelledBy, hint, disabled, readOnly, reversed, inverted, step, readerStep, ends, moveTo }: SliderThumbProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const paint = sliderPaint(theme);
  const [focused, setFocused] = useState(false);
  const enabled = !disabled && !readOnly;
  // In a mode with a lens the held thumb is a drop of clear glass that shows the track through it.
  const lensed = useGlassLens() !== null && !reduced;

  const swell = useDerivedValue(() => springTo(held.value === index ? 1 : 0, "press", reduced));
  const shown = useDerivedValue(() => {
    const open = held.value === index || focused;
    return reduced ? (open ? 1 : 0) : springTo(open ? 1 : 0, open ? "press" : "quick");
  });
  const seen = useDerivedValue(() => fadeTo(held.value === index || focused ? 1 : 0, 120, "out", reduced));

  const flex = useSharedValue(0);
  useAnimatedReaction(() => ({ at: (places.value[index] ?? 0), time: performance.now(), span: span.value }), (now, before) => {
    if (reduced || !before || now.at === before.at || now.span !== before.span) return;
    const speed = Math.abs(now.at - before.at) / Math.max((now.time - before.time) / 1000, 1 / 240);
    flex.value = withSpring(Math.min(STRETCH, speed * STRETCH_PER_SPEED), SPRINGS.quick, () => { "worklet"; flex.value = withSpring(0, SPRINGS.quick); });
  });

  const travel = useAnimatedStyle(() => ({ transform: vertical ? [{ translateY: (places.value[index] ?? 0) - size / 2 }] : [{ translateX: (places.value[index] ?? 0) - size / 2 }] }));
  const ball = useAnimatedStyle(() => {
    const grown = 1 + swell.value * (SWELL - 1), long = grown * (1 + flex.value), thin = grown * (1 - flex.value * 0.45);
    // The white thumb gives way to the lens, which grows by its own amounts.
    if (lensed) return { opacity: 1 - Math.min(1, Math.max(0, swell.value)), transform: [{ scaleX: 1 }, { scaleY: 1 }] };
    return { opacity: 1, transform: [{ scaleX: vertical ? thin : long }, { scaleY: vertical ? long : thin }] };
  });
  const thick = LENS.tall - 1, long = LENS.tall * LENS.long - 1;

  const reach = (size * (lensed ? LENS.tall : SWELL)) / 2 + theme.space[1.5];
  const width = useSharedValue(0);
  /** The bubble is above the thumb. Near an end it stays over the slider instead of leaving the screen. */
  const popped = useAnimatedStyle(() => {
    const at = (places.value[index] ?? 0), half = width.value / 2, total = span.value + size;
    const x = vertical ? BUBBLE_ROOM / 2 : width.value < total ? Math.max(half, Math.min(total - half, at)) : at;
    return {
      opacity: seen.value,
      transform: [
        { translateX: x - half },
        { translateY: (vertical ? at : area / 2) - reach + (1 - shown.value) * 12 },
        { scale: 0.5 + shown.value * 0.5 },
      ],
    };
  });

  const content = useMemo(() => ({ color: paint.onBubble, text: [theme.type("xs", "semibold"), { fontVariant: ["tabular-nums" as const] }] }), [paint.onBubble, theme]);
  const across = area / 2;

  const press = (key: string, shift: boolean): boolean => {
    const jump = shift || key.startsWith("Page") ? 10 : 1;
    const up = key === "PageUp" || key === (inverted && vertical ? "ArrowDown" : "ArrowUp") || key === (reversed ? "ArrowLeft" : "ArrowRight");
    const down = key === "PageDown" || key === (inverted && vertical ? "ArrowUp" : "ArrowDown") || key === (reversed ? "ArrowRight" : "ArrowLeft");
    if (key === "Home") moveTo(index, ends[0]);
    else if (key === "End") moveTo(index, ends[1]);
    else if (up || down) moveTo(index, value + step * jump * (up ? 1 : -1));
    else return false;
    return true;
  };

  return (
    <>
      <Animated.View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityLabelledBy={label ? undefined : labelledBy}
        accessibilityHint={hint}
        aria-valuemin={bounds[0]}
        aria-valuemax={bounds[1]}
        aria-valuenow={value}
        aria-valuetext={text}
        aria-disabled={disabled || undefined}
        {...(Platform.OS === "web" ? { "aria-orientation": vertical ? "vertical" : "horizontal", "aria-readonly": readOnly || undefined } : null)}
        accessibilityActions={enabled ? actions : undefined}
        onAccessibilityAction={(event) => {
          if (!enabled) return;
          if (event.nativeEvent.actionName === "increment") moveTo(index, value + readerStep);
          if (event.nativeEvent.actionName === "decrement") moveTo(index, value - readerStep);
        }}
        focusable={!disabled}
        tabIndex={disabled ? -1 : 0}
        onFocus={(event: FocusEvent) => {
          const target = event.target as unknown as { matches?: (selector: string) => boolean };
          setFocused(Platform.OS !== "web" || (target.matches?.(":focus-visible") ?? true));
        }}
        onBlur={() => setFocused(false)}
        onKeyDown={(event) => {
          const { key, shiftKey } = event.nativeEvent as unknown as { key: string; shiftKey?: boolean };
          if (enabled && press(key, Boolean(shiftKey))) event.preventDefault?.();
        }}
        style={[styles.thumb, { width: size, height: size, borderRadius: size / 2 }, vertical ? { left: across - size / 2 } : { top: across - size / 2 }, noOutline, travel]}
      >
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { borderRadius: size / 2, borderWidth: 2, borderColor: paint.ring, backgroundColor: paint.thumb, boxShadow: paint.shadow },
            focused ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: theme.focusRing.offset, outlineColor: theme.color.ring } : null,
            ball,
          ]}
        />
        {lensed ? <GlassDrop lift={swell} radius={size / 2} width={size} height={size} growth={vertical ? { x: thick, y: long } : { x: long, y: thick }} stretch={flex} vertical={vertical} /> : null}
      </Animated.View>
      {bubble === null ? null : (
        // Bottom edge on the top edge of the slider, then moved into place.
        <View pointerEvents="none" aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.anchor, vertical ? { left: across - BUBBLE_ROOM / 2, width: BUBBLE_ROOM } : { left: 0, right: 0 }]}>
          <Animated.View
            onLayout={(event) => { width.value = event.nativeEvent.layout.width; }}
            style={[{ minWidth: theme.space[7], paddingHorizontal: theme.space[2], paddingVertical: theme.space[0.5], borderRadius: theme.radius.full, alignItems: "center", backgroundColor: paint.bubble }, popped]}
          >
            <ContentStyleContext.Provider value={content}>{controlText(bubble, { numberOfLines: 1 })}</ContentStyleContext.Provider>
          </Animated.View>
        </View>
      )}
    </>
  );
}

/* The ball draws the focus ring, so the browser must not add its own. */
const noOutline = Platform.OS === "web" ? ({ outlineStyle: "none" } as unknown as ViewStyle) : null;
const styles = StyleSheet.create({
  thumb: { position: "absolute" },
  anchor: { position: "absolute", bottom: "100%", alignItems: "flex-start" },
});
