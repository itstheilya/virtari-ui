import { useCallback, useId, useRef, useState, type ReactNode, type Ref } from "react";
import {
  Platform, Pressable as RNPressable, StyleSheet, View,
  type BlurEvent, type FocusEvent, type GestureResponderEvent, type KeyDownEvent, type LayoutChangeEvent, type PressableProps as RNPressableProps, type StyleProp, type ViewStyle,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";
import { useContentStyle, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { composeHandlers, fadeTo, springTo, type ViewRef } from "@virtari-packages/native-utils";
import { Slot } from "./Slot";

const AnimatedPressable = Animated.createAnimatedComponent(RNPressable);

/** How far each kind of control gives under a finger. */
export const PRESS_SCALE = { control: 0.96, icon: 0.92, chip: 0.95, wide: 0.985, card: 0.985, none: 1 } as const;
export type PressScale = keyof typeof PRESS_SCALE;

export interface PressState {
  pressed: boolean;
  hovered: boolean;
  focusVisible: boolean;
}

export interface PressableProps extends Omit<RNPressableProps, "style" | "children" | "ref"> {
  /** Spring under the finger. `none` for rows and links. */
  scale?: PressScale;
  /** A soft light where the finger landed, in this color or the label color. */
  light?: boolean | string;
  /** Corner radius, needed to clip the light and shape the focus ring. */
  radius?: number;
  /** Focus ring color. Pass `false` when the component draws its own. */
  ring?: string | false;
  /** Pulls the ring inside the edge, for items in a clipped or tight list. */
  ringInset?: boolean;
  asChild?: boolean;
  style?: StyleProp<ViewStyle> | ((state: PressState) => StyleProp<ViewStyle>);
  children?: ReactNode | ((state: PressState) => ReactNode);
  ref?: Ref<ViewRef>;
}

/**
 * The base of every control: press spring and light, focus ring, disabled state,
 * and a hit area of at least `theme.targetMin` however small the drawing is.
 */
export function Pressable({
  scale = "none", light = false, radius = 0, ring, ringInset = false, asChild, disabled, hitSlop, style, children,
  onPressIn, onPressOut, onHoverIn, onHoverOut, onFocus, onBlur, onLayout, onKeyDown, accessibilityState, ref, ...props
}: PressableProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const content = useContentStyle();
  const gradient = useId().replace(/[^\w]/g, "");
  const [state, setState] = useState<PressState>({ pressed: false, hovered: false, focusVisible: false });
  // The measured box matters to what is drawn only through the slack around a small control. Held in a ref,
  // with the slack as state, a control that is already finger-sized does not render a second time when it is laid out.
  const measured = useRef({ width: 0, height: 0 });
  const [, setSlack] = useState("0,0");
  const box = measured.current;
  const [spot, setSpot] = useState<{ x: number; y: number } | null>(null);
  const size = useSharedValue(1);
  const glow = useSharedValue(0);
  const change = useCallback((next: Partial<PressState>) => setState((now) => ({ ...now, ...next })), []);

  const pressIn = (event: GestureResponderEvent) => {
    change({ pressed: true });
    if (scale !== "none") size.value = reduced ? 1 : springTo(PRESS_SCALE[scale], "quick");
    if (light) {
      const { locationX, locationY } = event.nativeEvent;
      setSpot({ x: Number.isFinite(locationX) ? locationX : measured.current.width / 2, y: Number.isFinite(locationY) ? locationY : measured.current.height / 2 });
      glow.value = fadeTo(1, 240);
    }
  };
  const pressOut = () => {
    change({ pressed: false });
    if (scale !== "none") size.value = springTo(1, "press", reduced);
    if (light) glow.value = fadeTo(0, 420);
  };
  const focus = (event: FocusEvent) => {
    // A touch never focuses a native pressable, so focus there means a keyboard or remote.
    const target = event.target as unknown as { matches?: (selector: string) => boolean };
    change({ focusVisible: Platform.OS !== "web" || (target.matches?.(":focus-visible") ?? true) });
  };
  // React Native Web presses on Space only for buttons. Checkboxes, radios, switches and tabs need it too.
  const pressOnSpace = (event: KeyDownEvent) => {
    const { target, currentTarget } = event;
    if (event.nativeEvent.key !== " " || target !== currentTarget || disabled || (props.role ?? props.accessibilityRole) === "button") return;
    if (!(event.nativeEvent as { repeat?: boolean }).repeat) props.onPress?.(event as unknown as GestureResponderEvent);
    // Last, because a press that is already prevented does nothing.
    event.preventDefault();
  };
  const layout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    measured.current = { width, height };
    setSlack(width ? `${Math.max(0, theme.targetMin - width)},${Math.max(0, theme.targetMin - height)}` : "0,0");
  };

  const transform = useAnimatedStyle(() => ({ transform: [{ scale: size.value }] }));
  const glowing = useAnimatedStyle(() => ({ opacity: glow.value }));
  const slack = { x: Math.max(0, (theme.targetMin - box.width) / 2), y: Math.max(0, (theme.targetMin - box.height) / 2) };
  const ringStyle: ViewStyle | null = state.focusVisible && ring !== false
    ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: ringInset ? -theme.focusRing.width : theme.focusRing.offset, outlineColor: ring ?? theme.color.ring }
    : Platform.OS === "web" ? { outlineWidth: 0 } : null;
  const reach = Math.max(box.width, box.height, 48) * 0.9;

  const shared = {
    ...props,
    onKeyDown,
    disabled,
    hitSlop: hitSlop ?? (box.width ? { left: slack.x, right: slack.x, top: slack.y, bottom: slack.y } : undefined),
    accessibilityState: disabled ? { ...accessibilityState, disabled: true } : accessibilityState,
    onPressIn: composeHandlers(onPressIn, pressIn),
    onPressOut: composeHandlers(onPressOut, pressOut),
    onHoverIn: composeHandlers(onHoverIn, () => change({ hovered: true })),
    onHoverOut: composeHandlers(onHoverOut, () => change({ hovered: false })),
    onFocus: composeHandlers(onFocus, focus),
    onBlur: composeHandlers(onBlur, (_: BlurEvent) => change({ focusVisible: false })),
    onLayout: composeHandlers(onLayout, layout),
  };
  const resolved = typeof style === "function" ? style(state) : style;
  const body = typeof children === "function" ? children(state) : children;

  if (asChild) return <Slot {...shared} ref={ref} style={[resolved, ringStyle]}>{body}</Slot>;
  return (
    <AnimatedPressable {...shared} onKeyDown={Platform.OS === "web" ? composeHandlers(onKeyDown, pressOnSpace) : onKeyDown} ref={ref} style={[{ borderRadius: radius }, resolved, ringStyle, scale === "none" ? null : transform]}>
      {light && spot ? (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden" }, glowing]}>
          <Svg width={reach * 2} height={reach * 2} style={{ position: "absolute", left: spot.x - reach, top: spot.y - reach }}>
            <Defs>
              <RadialGradient id={gradient}>
                <Stop offset="0" stopColor={typeof light === "string" ? light : content.color ?? theme.color.text} stopOpacity={0.24} />
                <Stop offset="1" stopColor={typeof light === "string" ? light : content.color ?? theme.color.text} stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={reach} cy={reach} r={reach} fill={`url(#${gradient})`} />
          </Svg>
        </Animated.View>
      ) : null}
      {body}
    </AnimatedPressable>
  );
}
