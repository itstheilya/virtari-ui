import { useRef, useState, type ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, type AnimatedStyle } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { ContentStyleContext, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import { rubberBand, springTo } from "@virtari-packages/native-utils";
import type { RowAction, RowActions } from "./context";
import { SWIPE_ACTION, SWIPE_GIVE, actionColors } from "./DataTable.tokens";

/** Only one row stays open at a time. */
let openRow: { close: () => void } | null = null;
let swipedAt = 0;
/** Browsers report a press when a drag that began on the row ends. */
export const justSwiped = () => Date.now() - swipedAt < 100;

type AnimatedProp = StyleProp<AnimatedStyle<ViewStyle>>;

export interface SwipeRowProps {
  actions: RowActions;
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}

/** Pull the row aside to uncover its actions. Nothing runs from the pull alone, so a slip cannot delete a row. */
export function SwipeRow({ actions: { start = [], end = [] }, style, children }: SwipeRowProps) {
  const reduced = useReducedMotion();
  const sign = useDirection() === "rtl" ? -1 : 1;
  // Positive uncovers the actions at the start, in either direction.
  const x = useSharedValue(0), from = useSharedValue(0), rested = useSharedValue(0);
  const [side, setSide] = useState<"start" | "end" | null>(null);
  const [touched, setTouched] = useState(false);
  const high = start.length * SWIPE_ACTION, low = -end.length * SWIPE_ACTION;
  const own = useRef({ close: () => {} });
  own.current.close = () => { x.value = springTo(0, "quick", reduced); setSide(null); };

  const grab = () => {
    setTouched(true);
    if (openRow !== own.current) openRow?.close();
    openRow = own.current;
  };
  const rest = (at: number) => { swipedAt = Date.now(); setSide(at > 0 ? "start" : at < 0 ? "end" : null); if (!at && openRow === own.current) openRow = null; };

  const pan = usePanGesture({
    enabled: high > 0 || low < 0,
    activeOffsetX: [-12, 12],
    failOffsetY: [-10, 10],
    // Whether a translation counts the way to activation differs by platform.
    onActivate: (event) => { "worklet"; rested.value = x.value; from.value = x.value - event.translationX * sign; scheduleOnRN(grab); },
    onUpdate: (event) => {
      "worklet";
      const want = from.value + event.translationX * sign;
      const kept = Math.min(high, Math.max(low, want));
      x.value = kept + rubberBand(want - kept, SWIPE_GIVE);
    },
    onDeactivate: (event) => {
      "worklet";
      const speed = event.velocityX * sign;
      const aim = x.value + speed * 0.12;
      const target = event.canceled ? rested.value : aim > high / 2 && high > 0 ? high : aim < low / 2 && low < 0 ? low : 0;
      x.value = springTo(target, "settle", reduced, speed);
      scheduleOnRN(rest, target);
    },
  });
  const row = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * sign }] }));
  const startPanel = useAnimatedStyle(() => ({ transform: [{ translateX: Math.min(0, x.value - high) * sign }] }));
  const endPanel = useAnimatedStyle(() => ({ transform: [{ translateX: Math.max(0, x.value - low) * sign }] }));

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <View style={[styles.clip, style]}>
        <Animated.View style={row}>
          {children}
          {side ? <Pressable accessible={false} importantForAccessibility="no" aria-hidden tabIndex={-1} hitSlop={0} onPress={() => own.current.close()} style={StyleSheet.absoluteFill} /> : null}
        </Animated.View>
        {touched && high ? <Panel edge="start" shown={side === "start"} actions={start} style={startPanel} close={() => own.current.close()} /> : null}
        {touched && low ? <Panel edge="end" shown={side === "end"} actions={end} style={endPanel} close={() => own.current.close()} /> : null}
      </View>
    </GestureDetector>
  );
}

function Panel({ edge, shown, actions, style, close }: { edge: "start" | "end"; shown: boolean; actions: RowAction[]; style: AnimatedProp; close: () => void }) {
  const theme = useTheme();
  return (
    <Animated.View
      // Readers reach the same actions from the row itself, without the gesture.
      aria-hidden={!shown || undefined}
      accessibilityElementsHidden={!shown}
      importantForAccessibility={shown ? "auto" : "no-hide-descendants"}
      style={[styles.panel, { [edge]: 0, width: actions.length * SWIPE_ACTION }, style]}
    >
      {actions.map((action) => {
        const colors = actionColors(theme, action.color ?? "neutral");
        return (
          <Pressable
            key={action.id}
            accessibilityRole="button"
            accessibilityLabel={action.label}
            tabIndex={shown ? 0 : -1}
            ringInset
            hitSlop={0}
            onPress={() => { close(); action.onPress(); }}
            style={({ pressed }) => [styles.action, { gap: theme.space[0.5], paddingHorizontal: theme.space[1], backgroundColor: pressed ? colors.pressed : colors.fill }]}
          >
            <ContentStyleContext.Provider value={{ color: colors.ink, iconSize: 20 }}>
              {action.icon ? <Icon icon={action.icon} /> : null}
              <Text size="1" weight="medium" tone="inherit" numberOfLines={1}>{action.label}</Text>
            </ContentStyleContext.Provider>
          </Pressable>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  clip: { overflow: "hidden" },
  panel: { position: "absolute", top: 0, bottom: 0, flexDirection: "row" },
  action: { flex: 1, alignItems: "center", justifyContent: "center" },
});
