import { View, type AccessibilityActionEvent } from "react-native";
import { GestureDetector, usePanGesture, useSimultaneousGestures, useTapGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { BaseText, useDirection, useTheme } from "@virtari-packages/native-core";
import { BAR_LENGTH, BAR_THICKNESS, type CarouselPaginationLook } from "./Carousel.tokens";
import { progressOf, type Track } from "./geometry";

interface DotsProps {
  offset: SharedValue<number>;
  track: Track;
  active: number;
  look: CarouselPaginationLook;
  vertical: boolean;
  dot: number;
  gap: number;
  color: string;
  label: string;
  value: string;
  onSelect: (index: number) => void;
}

/** One control: tap a dot, or slide a finger along the row. A screen reader swipes up and down on it. */
export function Dots({ offset, track, active, look, vertical, dot, gap, color, label, value, onSelect }: DotsProps) {
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const pages = track.maxIndex + 1;
  const bars = look === "bars";
  const length = bars ? BAR_LENGTH : dot;
  const thick = bars ? BAR_THICKNESS : dot;
  const pill = bars ? BAR_LENGTH : dot * 2;
  const pitch = length + gap;
  const last = useSharedValue(-1);
  const pick = (point: number) => {
    "worklet";
    const index = Math.max(0, Math.min(pages - 1, Math.floor((!vertical && rtl ? pages * pitch - point : point) / pitch)));
    if (index === last.value) return;
    last.value = index;
    scheduleOnRN(onSelect, index);
  };
  const around = { top: 14, bottom: 14, left: 8, right: 8 };
  const tap = useTapGesture({ hitSlop: around, onDeactivate: (event) => { "worklet"; last.value = -1; pick(vertical ? event.y : event.x); } });
  const scrub = usePanGesture({
    hitSlop: around,
    minDistance: 4,
    onActivate: () => { "worklet"; last.value = -1; },
    onUpdate: (event) => { "worklet"; pick(vertical ? event.y : event.x); },
  });
  const gesture = useSimultaneousGestures(tap, scrub);

  // The front of the pill leaves first and the back follows, so it stretches from one dot to the next.
  const moving = useAnimatedStyle(() => {
    const at = progressOf(offset.value, track);
    const from = Math.floor(at), part = at - from;
    let head = from + Math.min(1, part * 1.6), tail = from + Math.max(0, (part - 0.375) * 1.6);
    if (track.loop && at > track.count - 1) {
      head = (track.count - 1) * (1 - part);
      tail = head;
    }
    const start = (Math.min(head, tail) + 0.5) * pitch - pill / 2;
    const size = Math.abs(head - tail) * pitch + pill;
    return vertical ? { height: size, transform: [{ translateY: start }] } : { width: size, transform: [{ translateX: rtl ? -start : start }] };
  });

  const act = (event: AccessibilityActionEvent) => {
    const next = active + (event.nativeEvent.actionName === "increment" ? 1 : -1);
    if (next >= 0 && next < pages) onSelect(next);
  };
  const access = {
    accessible: true,
    accessibilityRole: "adjustable" as const,
    accessibilityLabel: label,
    "aria-valuemin": 1,
    "aria-valuemax": pages,
    "aria-valuenow": active + 1,
    "aria-valuetext": value,
    accessibilityActions: [{ name: "increment" }, { name: "decrement" }],
    onAccessibilityAction: act,
  };
  if (look === "fraction") {
    return <View {...access}><BaseText style={[theme.type("xs", "medium"), { color: theme.color.text, fontVariant: ["tabular-nums"] }]}>{`${active + 1} / ${pages}`}</BaseText></View>;
  }
  return (
    <GestureDetector gesture={gesture} touchAction={vertical ? "pan-x" : "pan-y"}>
      <View {...access} style={{ flexDirection: vertical ? "column" : "row", [vertical ? "width" : "height"]: thick }}>
        {Array.from({ length: pages }, (_, index) => (
          <View key={index} style={vertical ? { height: pitch, alignItems: "center", justifyContent: "center" } : { width: pitch, alignItems: "center" }}>
            <View style={{ [vertical ? "height" : "width"]: length, [vertical ? "width" : "height"]: thick, borderRadius: thick, backgroundColor: theme.color.borderStrong }} />
          </View>
        ))}
        <Animated.View pointerEvents="none" style={[{ position: "absolute", top: 0, start: 0, [vertical ? "width" : "height"]: thick, borderRadius: thick, backgroundColor: color }, moving]} />
      </View>
    </GestureDetector>
  );
}
