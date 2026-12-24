import { Children, useEffect, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useFrameCallback, useSharedValue } from "react-native-reanimated";
import IconPlayerPauseFilled from "@tabler/icons-react-native/IconPlayerPauseFilled";
import IconPlayerPlayFilled from "@tabler/icons-react-native/IconPlayerPlayFilled";
import { controlText, useDirection, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { EdgeFade } from "./EdgeFade";
import { MARQUEE_EASE, MARQUEE_TRACK } from "./ScrollArea.tokens";

export interface MarqueeProps {
  seconds: number;
  reverse: boolean;
  mask: number;
  maskColor: string;
  pauseLabel: string;
  playLabel: string;
  children: ReactNode;
}

/** Drifts by itself. A finger stops it, drags it and can throw it, and a button pauses it. */
export function Marquee({ seconds, reverse, mask, maskColor, pauseLabel, playLabel, children }: MarqueeProps) {
  const theme = useTheme();
  const forward = useDirection() === "rtl" ? -1 : 1;
  const [paused, setPaused] = useState(false);
  const [room, setRoom] = useState(0);
  const [length, setLength] = useState(0);
  const at = useSharedValue(0);
  const speed = useSharedValue(0);
  const held = useSharedValue(false);
  const loop = useSharedValue(0);
  const cruise = useSharedValue(0);
  useEffect(() => {
    loop.value = length;
    cruise.value = paused || !length ? 0 : (length / Math.max(seconds, 1)) * (reverse ? -1 : 1);
  }, [length, paused, seconds, reverse, loop, cruise]);

  useFrameCallback((frame) => {
    const dt = Math.min(frame.timeSincePreviousFrame ?? 0, 64) / 1000;
    if (!loop.value || held.value || !dt) return;
    speed.value += (cruise.value - speed.value) * Math.min(1, dt * MARQUEE_EASE);
    if (Math.abs(speed.value) < 0.5 && cruise.value === 0) return;
    at.value = (((at.value + speed.value * dt) % loop.value) + loop.value) % loop.value;
  });

  const gesture = usePanGesture({
    activeOffsetX: [-6, 6],
    failOffsetY: [-12, 12],
    onBegin: () => { "worklet"; held.value = true; },
    onUpdate: (event) => {
      "worklet";
      if (loop.value) at.value = (((at.value - event.changeX * forward) % loop.value) + loop.value) % loop.value;
    },
    onDeactivate: (event) => { "worklet"; speed.value = -event.velocityX * forward; },
    onFinalize: () => { "worklet"; held.value = false; },
  });
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: -at.value * forward }] }));

  const items = Children.toArray(children);
  const copies = length && room ? Math.ceil(room / length) + 1 : 1;
  const gap = theme.space[3];
  return (
    <View style={[styles.row, { gap: theme.spacing.clusterGap }]}>
      <GestureDetector gesture={gesture} touchAction="pan-y">
        <View style={styles.window} onLayout={(event) => setRoom(event.nativeEvent.layout.width)}>
          <Animated.View style={[styles.track, moving]}>
            {Array.from({ length: copies }, (_, copy) => (
              <View
                key={copy}
                onLayout={copy ? undefined : (event) => setLength(event.nativeEvent.layout.width)}
                aria-hidden={copy > 0 || undefined}
                importantForAccessibility={copy ? "no-hide-descendants" : "auto"}
                accessibilityElementsHidden={copy > 0}
                style={[styles.copy, { gap, paddingEnd: gap }]}
              >
                {controlText(items)}
              </View>
            ))}
          </Animated.View>
          {mask ? <><EdgeFade edge="left" size={mask} color={maskColor} amount={1} /><EdgeFade edge="right" size={mask} color={maskColor} amount={1} /></> : null}
        </View>
      </GestureDetector>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={paused ? playLabel : pauseLabel}
        scale="icon"
        radius={theme.radius.full}
        onPress={() => setPaused((now) => !now)}
        style={(state) => [styles.pause, { width: theme.size["2xs"], height: theme.size["2xs"], backgroundColor: state.pressed || state.hovered ? theme.color.surfaceActive : theme.color.bgMuted }]}
      >
        <Icon icon={paused ? IconPlayerPlayFilled : IconPlayerPauseFilled} size={14} color="muted" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  window: { flex: 1, overflow: "hidden" },
  track: { flexDirection: "row", alignItems: "center", alignSelf: "flex-start", width: MARQUEE_TRACK },
  copy: { flexDirection: "row", alignItems: "center", flexShrink: 0 },
  pause: { alignItems: "center", justifyContent: "center" },
});
