import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import {
  Platform, Pressable as RNPressable,
  type BlurEvent, type FocusEvent, type GestureResponderEvent, type KeyDownEvent, type LayoutChangeEvent, type PressableProps as RNPressableProps, type StyleProp, type ViewStyle,
} from "react-native";
import Animated from "react-native-reanimated";
import { useContentStyle, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { composeHandlers, mergeRefs, type ViewRef } from "@virtari-packages/native-utils";
import { PressContentProvider, PressLight, usePressLight } from "./PressLight";
import { Slot } from "./Slot";
import { LIQUID_PRESS, MOVE_EVENT, boxOf, touchPoint, usePressMotion, type PressMotion } from "./usePressMotion";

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
  /** A soft light where the finger landed, in this color or the label color. It spreads as it fades. */
  light?: boolean | string;
  /** Glass: the control swells under a press instead of giving. */
  swell?: boolean;
  /** A held finger pulls the control a few points after it, stretched like gel, and it swings back. */
  pull?: boolean;
  /** When this value changes, the control swells once and is lit at its middle: something has succeeded. */
  pulse?: unknown;
  /** Another body that moves in place of this control: the bar of an attached group. From `usePressMotion`. */
  body?: PressMotion;
  /** Drawn first, beneath the light and the content: the control's glass. */
  under?: ReactNode;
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

/* React Native holds the press back itself: a touch a scroll view takes within the delay never shows, and a shorter tap shows as it ends. A mouse is not held back. */
const TOUCH_DELAY = Platform.OS === "web" ? undefined : LIQUID_PRESS.touchDelay;

/** What the moving kind adds to the still one. */
interface Liquid {
  style: StyleProp<ViewStyle>;
  light: ReactNode;
  down(event: GestureResponderEvent): void;
  up(): void;
  move?(event: GestureResponderEvent): void;
  measure(width: number, height: number): void;
}

/**
 * The base of every control: press spring and light, focus ring, disabled state,
 * and a hit area of at least `theme.targetMin` however small the drawing is.
 * A control that asks for no motion gets none of its machinery.
 */
export function Pressable(props: PressableProps) {
  const moves = (props.scale ?? "none") !== "none" || Boolean(props.light || props.swell || props.pull || props.body) || props.pulse !== undefined;
  // Once it has moved it stays that kind, so a control that turns its motion off is not mounted again.
  const moved = useRef(moves);
  if (moves) moved.current = true;
  return moved.current && !props.asChild ? <LiquidPressable {...props} /> : <StillPressable {...props} />;
}

function LiquidPressable(props: PressableProps) {
  const { scale = "none", light = false, swell = false, pull = false, pulse, body: outer, radius = 0, ref } = props;
  const theme = useTheme();
  const reduced = useReducedMotion();
  const content = useContentStyle();
  const own = usePressMotion({ to: PRESS_SCALE[scale], swell, pull, reduced });
  const moving = outer ?? own;
  const glow = usePressLight(reduced);
  // The light is mounted by the first press, in the render that press causes anyway.
  const [lit, setLit] = useState(false);
  const host = useRef<ViewRef | null>(null);
  const box = useRef({ width: 0, height: 0 });
  const downAt = useRef(0);
  const hostRef = useMemo(() => mergeRefs(ref, host), [ref]);

  const last = useRef(pulse);
  useEffect(() => {
    if (Object.is(last.current, pulse)) return;
    last.current = pulse;
    moving.pulse();
    if (!light) return;
    // A swell nobody pressed is lit as a press at the middle is.
    glow.show(0, 0);
    glow.hide(LIQUID_PRESS.pulseHold);
    setLit(true);
  }, [pulse, moving, glow, light]);

  const liquid: Liquid = {
    style: outer ? null : own.body,
    light: lit && light
      ? <PressLight light={glow} radius={radius} width={box.current.width} color={typeof light === "string" ? light : content.color ?? theme.color.text} />
      : null,
    down(event) {
      const rect = boxOf(host.current);
      downAt.current = Date.now();
      // An attached group measures itself: the press is taken from where the finger is on screen.
      moving.down(event, outer ? undefined : rect);
      if (!light) return;
      const { width, height } = box.current;
      const point = touchPoint(event);
      const { locationX, locationY } = event.nativeEvent;
      // The box is scaled while it moves; the light is placed in the control's own points.
      const x = rect && point ? ((point.x - rect.left) / rect.width) * width : Number.isFinite(locationX) ? locationX : width / 2;
      const y = rect && point ? ((point.y - rect.top) / rect.height) * height : Number.isFinite(locationY) ? locationY : height / 2;
      glow.show(x - width / 2, y - height / 2);
      if (!lit) setLit(true);
    },
    up() {
      moving.up();
      if (light) glow.hide(reduced ? 0 : Math.max(0, LIQUID_PRESS.minPress - (Date.now() - downAt.current)));
    },
    move: pull || outer ? moving.move : undefined,
    measure(width, height) {
      box.current = { width, height };
      own.measure(width, height);
    },
  };
  return (
    <PressContentProvider value={moving.shape}>
      <StillPressable unstable_pressDelay={TOUCH_DELAY} {...props} ref={hostRef} liquid={liquid} />
    </PressContentProvider>
  );
}

function StillPressable({
  scale: _scale, light: _light, swell: _swell, pull: _pull, pulse: _pulse, body: _body, under, liquid,
  radius = 0, ring, ringInset = false, asChild, disabled, hitSlop, style, children,
  onPressIn, onPressOut, onHoverIn, onHoverOut, onFocus, onBlur, onLayout, onKeyDown, accessibilityState, ref, ...props
}: PressableProps & { liquid?: Liquid }) {
  const theme = useTheme();
  const [state, setState] = useState<PressState>({ pressed: false, hovered: false, focusVisible: false });
  // The measured box matters to what is drawn only through the slack around a small control. Held in a ref,
  // with the slack as state, a control that is already finger-sized does not render a second time when it is laid out.
  const measured = useRef({ width: 0, height: 0 });
  const [, setSlack] = useState("0,0");
  const box = measured.current;
  const change = useCallback((next: Partial<PressState>) => setState((now) => ({ ...now, ...next })), []);

  const pressIn = (event: GestureResponderEvent) => {
    change({ pressed: true });
    liquid?.down(event);
  };
  const pressOut = () => {
    change({ pressed: false });
    liquid?.up();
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
    liquid?.measure(width, height);
    setSlack(width ? `${Math.max(0, theme.targetMin - width)},${Math.max(0, theme.targetMin - height)}` : "0,0");
  };

  const slack = { x: Math.max(0, (theme.targetMin - box.width) / 2), y: Math.max(0, (theme.targetMin - box.height) / 2) };
  const ringStyle: ViewStyle | null = state.focusVisible && ring !== false
    ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: ringInset ? -theme.focusRing.width : theme.focusRing.offset, outlineColor: ring ?? theme.color.ring }
    : Platform.OS === "web" ? { outlineWidth: 0 } : null;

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
    ...(liquid?.move ? { [MOVE_EVENT]: composeHandlers((props as Record<string, ((event: GestureResponderEvent) => void) | undefined>)[MOVE_EVENT], liquid.move) } : null),
  };
  const resolved = typeof style === "function" ? style(state) : style;
  const body = typeof children === "function" ? children(state) : children;

  if (asChild) return <Slot {...shared} ref={ref} style={[resolved, ringStyle]}>{body}</Slot>;
  return (
    <AnimatedPressable {...shared} onKeyDown={Platform.OS === "web" ? composeHandlers(onKeyDown, pressOnSpace) : onKeyDown} ref={ref} style={[{ borderRadius: radius }, resolved, ringStyle, liquid?.style]}>
      {under}
      {liquid?.light}
      {body}
    </AnimatedPressable>
  );
}
