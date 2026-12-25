import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { GestureDetector, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import IconArrowsLeftRight from "@tabler/icons-react-native/IconArrowsLeftRight";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import IconTrash from "@tabler/icons-react-native/IconTrash";
import { Rect } from "react-native-svg";
import { BaseText, useDirection, useReducedMotion, useTheme, useCorner } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { useAxisGate } from "@virtari-packages/native-travel";
import { SPRINGS, springTo, useEvent } from "@virtari-packages/native-utils";
import { ChannelSlider } from "./ChannelSlider";
import { ColorFill } from "./ColorFill";
import { PICKER, THUMB_LIFT, thumbFrame } from "./ColorPicker.tokens";
import { adjustableProps } from "./adjustable";
import { addGradientStop, removeGradientStop, rgbaToHexString, updateStopPosition } from "./color-utils";
import type { ColorPickerLabels } from "./labels";
import type { ColorPickerValue, ColorStop } from "./types";

type Gradient = Exclude<ColorPickerValue, { type: "solid" }>;
const EDGE = PICKER.thumb / 2 + 4;

export interface GradientEditorProps {
  value: Gradient;
  activeId: string;
  locked: boolean;
  labels: ColorPickerLabels;
  onSelect: (id: string) => void;
  onChange: (value: ColorPickerValue, activeId: string, done: boolean) => void;
}

/** The gradient itself, a bar with a grabbable pin for each stop, and the angle. The color editor below it edits the chosen stop. */
export function GradientEditor({ value, activeId, locked, labels, onSelect, onChange }: GradientEditorProps) {
  const theme = useTheme();
  const corner = useCorner(theme.radius.code);
  const rtl = useDirection() === "rtl";
  const [width, setWidth] = useState(0);
  const angle = useSharedValue(value.type === "linear" ? value.angle : 0);
  const span = Math.max(0, width - EDGE * 2);

  const add = (position: number) => {
    const { value: next, stopId } = addGradientStop(value, position);
    if (stopId) onChange(next, stopId, true);
  };
  /** Halfway through the widest gap, so a new stop never lands on another. */
  const addInGap = () => {
    const places = [0, ...value.stops.map((stop) => stop.position), 100];
    let at = 50, widest = 0;
    places.forEach((place, index) => {
      const gap = (places[index + 1] ?? place) - place;
      if (gap > widest) { widest = gap; at = place + gap / 2; }
    });
    add(at);
  };
  const touch = useEvent((x: number) => {
    if (!span) return;
    const along = (x - EDGE) / span;
    const position = (rtl ? 1 - along : along) * 100;
    const near = value.stops.reduce((best, stop) => (Math.abs(stop.position - position) < Math.abs(best.position - position) ? stop : best));
    if ((Math.abs(near.position - position) / 100) * span <= PICKER.thumb * 0.75) onSelect(near.id);
    else add(position);
  });
  const tap = useTapGesture({ enabled: !locked, onActivate: (event) => { "worklet"; scheduleOnRN(touch, event.x); } });

  return (
    <View style={{ gap: theme.space[3] }}>
      <ColorFill checker value={value} style={{ height: PICKER.preview, borderRadius: corner }} />
      <GestureDetector gesture={tap} touchAction="pan-y">
        <View
          role="group"
          aria-label={labels.gradient}
          testID="gradient-track"
          style={{ height: PICKER.gradientTrack, direction: "ltr", justifyContent: "center" }}
          onLayout={({ nativeEvent: { layout } }) => setWidth(layout.width)}
        >
          <ColorFill
            checker
            value={{ type: "linear", repeating: false, angle: rtl ? 270 : 90, stops: value.stops }}
            style={[StyleSheet.absoluteFill, { borderRadius: corner }]}
          />
          {span ? value.stops.map((stop, index) => (
            <Pin
              key={stop.id}
              stop={stop}
              label={labels.stop(index + 1, rgbaToHexString(stop.color))}
              active={stop.id === activeId}
              span={span}
              locked={locked}
              onSelect={() => onSelect(stop.id)}
              onMove={(position, done) => onChange(updateStopPosition(value, stop.id, position), stop.id, done)}
            />
          )) : null}
        </View>
      </GestureDetector>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.space[2] }}>
        <Button size="xs" variant="soft" color="contrast" disabled={locked} leftSection={<Icon icon={IconPlus} />} onPress={addInGap}>{labels.addStop}</Button>
        <Button
          size="xs"
          variant="soft"
          color="contrast"
          disabled={locked}
          leftSection={<Icon icon={IconArrowsLeftRight} />}
          onPress={() => onChange({ ...value, stops: value.stops.map((stop) => ({ ...stop, position: 100 - stop.position })).reverse() }, activeId, true)}
        >
          {labels.reverse}
        </Button>
        <Button
          size="xs"
          variant="soft"
          color="danger"
          disabled={locked || value.stops.length <= 2}
          leftSection={<Icon icon={IconTrash} />}
          onPress={() => {
            const index = value.stops.findIndex((stop) => stop.id === activeId);
            const next = value.stops[index - 1] ?? value.stops[index + 1];
            if (next) onChange(removeGradientStop(value, activeId), next.id, true);
          }}
        >
          {labels.removeStop}
        </Button>
      </View>
      {value.type === "linear" ? (
        <View>
          <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ flexDirection: "row", justifyContent: "space-between" }}>
            <BaseText style={[theme.type("sm", "medium"), { color: theme.color.text }]}>{labels.angle}</BaseText>
            <BaseText style={[theme.type("sm"), { color: theme.color.textMuted, fontVariant: ["tabular-nums"] }]}>{`${Math.round(value.angle)}°`}</BaseText>
          </View>
          <ChannelSlider
            testID="angle-slider"
            label={labels.angle}
            value={value.angle}
            text={`${Math.round(value.angle)}°`}
            max={360}
            position={angle}
            thumb={{ h: 0, s: 0, v: theme.isDark ? 75 : 45, a: 1 }}
            locked={locked}
            onChange={(next, done) => onChange({ ...value, angle: next }, activeId, done)}
            track={() => <Rect width="100%" height="100%" fill={theme.color.bgMuted} />}
          />
        </View>
      ) : null}
    </View>
  );
}

interface PinProps {
  stop: ColorStop;
  label: string;
  active: boolean;
  span: number;
  locked: boolean;
  onSelect: () => void;
  onMove: (position: number, done: boolean) => void;
}

function Pin({ stop, label, active, span, locked, onSelect, onMove }: PinProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const at = useSharedValue(stop.position);
  const from = useSharedValue(0);
  const start = useSharedValue(0);
  const lift = useSharedValue(reduced ? 1 : 0.6);
  const held = useRef(false);
  const [released, setReleased] = useState(0);
  const [focused, setFocused] = useState(false);

  useEffect(() => { lift.value = springTo(1, "bud", reduced); }, [lift, reduced]);
  useEffect(() => { if (!held.current) at.value = springTo(stop.position, "settle", reduced); }, [stop.position, released, reduced, at]);

  const move = useEvent((position: number) => { held.current = true; onMove(position, false); });
  const drop = useEvent((position: number) => { held.current = false; setReleased((n) => n + 1); onMove(position, true); });
  const grab = useEvent(onSelect);
  const place = (x: number) => { "worklet"; return Math.min(100, Math.max(0, from.value + ((rtl ? -1 : 1) * (x - start.value) * 100) / span)); };
  const gate = useAxisGate();
  const pan = usePanGesture({
    enabled: !locked,
    manualActivation: true,
    onTouchesDown: gate.onTouchesDown,
    onTouchesMove: gate.onTouchesMove,
    hitSlop: (theme.targetMin - PICKER.thumb) / 2,
    // Measured from the touch: the platforms disagree on whether translation counts the way to activation.
    onBegin: (event) => { "worklet"; start.value = event.absoluteX; from.value = at.value; lift.value = springTo(THUMB_LIFT, "press", reduced); },
    onActivate: () => { "worklet"; scheduleOnRN(grab); },
    onUpdate: (event) => {
      "worklet";
      const next = place(event.absoluteX);
      at.value = reduced ? next : withSpring(next, SPRINGS.drag);
      scheduleOnRN(move, next);
    },
    onDeactivate: (event) => { "worklet"; scheduleOnRN(drop, place(event.absoluteX)); },
    onFinalize: () => { "worklet"; lift.value = springTo(1, "press", reduced); },
  });
  const moving = useAnimatedStyle(() => {
    const along = Math.min(1, Math.max(0, at.value / 100));
    return { transform: [{ translateX: EDGE + (rtl ? 1 - along : along) * span - PICKER.thumb / 2 }, { scale: lift.value }] };
  });

  return (
    <GestureDetector gesture={pan} touchAction="pan-y">
      <Animated.View
        {...adjustableProps({ label, value: stop.position, text: `${Math.round(stop.position)}%`, max: 100, disabled: locked, rtl, onAdjust: (next) => onMove(next, true) })}
        onFocus={() => { setFocused(true); onSelect(); }}
        onBlur={() => setFocused(false)}
        accessibilityState={{ selected: active, disabled: locked }}
        style={[
          styles.pin,
          thumbFrame(theme),
          { backgroundColor: rgbaToHexString(stop.color, false), zIndex: active ? 1 : 0 },
          { outlineStyle: "solid", outlineWidth: active || focused ? 3 : 0, outlineColor: theme.color.ring, outlineOffset: focused ? 2 : 0 },
          moving,
        ]}
      />
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  pin: { position: "absolute", left: 0, width: PICKER.thumb, height: PICKER.thumb, borderRadius: PICKER.thumb / 2 },
});
