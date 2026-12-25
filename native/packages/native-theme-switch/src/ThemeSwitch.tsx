import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Platform, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";
import { useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { mergeRefs, useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { LiquidHold } from "./Liquid";
import { LOOKS, SceneContext, type Scene } from "./looks";
import { TRACKS, switchBox, type ThemeSwitchLook, type ThemeSwitchSize, type ThemeSwitchWords } from "./ThemeSwitch.tokens";

/**
 * How long the switch moves before the app follows, in milliseconds. Whoever
 * presses it has to see that the press counted, and the effect starts when that has been seen.
 */
export const THEME_LEAD = 240;

export interface ThemeSwitchProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "asChild" | "style"> {
  /** Dark is on. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Set the theme here. */
  onCheckedChange?: (dark: boolean) => void;
  /** `sky`, `pill`, `dial` and `liquid` are tracks. The others are icon buttons. Default `morph`. */
  look?: ThemeSwitchLook;
  /** The words on the track of the `liquid` look. Default `Light` and `Dark`. */
  words?: Partial<ThemeSwitchWords>;
  /** The heights of buttons and fields. Default `md`. */
  size?: ThemeSwitchSize;
  /**
   * What `useThemeTransition` of `native-theme-transition` or `useThemeWave` of `native-wave` returns. The switch
   * turns at once, and `THEME_LEAD` later the change runs inside it, from this switch.
   */
  transition?: (update: () => void, options: { origin: RefObject<ViewRef | null> }) => unknown;
  style?: StyleProp<ViewStyle>;
}

/** Turns the dark theme on and off, with the same nine drawings as on the web. */
export function ThemeSwitch({
  checked: given, defaultChecked = false, onCheckedChange, look = "morph", words, size = "md", transition, disabled,
  accessibilityLabel = "Dark mode", onPress, style, ref, ...props
}: ThemeSwitchProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const [checked, setChecked] = useControllableState({ value: given, defaultValue: defaultChecked, onChange: onCheckedChange });
  const root = useRef<ViewRef | null>(null);
  const refs = useMemo(() => mergeRefs(root, ref), [ref]);
  /** What the switch shows while the app has not followed yet. A quick second press turns it back. */
  const [ahead, setAhead] = useState<boolean | null>(null);
  const heading = useRef<boolean | null>(null);
  const waiting = useRef<{ timer: ReturnType<typeof setTimeout>; change: () => void } | null>(null);
  /** The transition that is on now. A change made meanwhile waits for its end, so two never run at once. */
  const running = useRef<PromiseLike<unknown> | null>(null);
  const shown = ahead ?? checked;
  const { width, height, radius } = switchBox(theme, look, size);
  const track = look in TRACKS;
  const art = track ? { width, height } : { width: Math.round(height * 0.55), height: Math.round(height * 0.55) };
  const scene = useMemo<Scene>(() => ({ dark: shown, reduced, ...art, ink: theme.color.text }), [shown, reduced, art.width, art.height, theme]); // eslint-disable-line react-hooks/exhaustive-deps
  const Art = LOOKS[look];

  const toggle = () => {
    const next = !(heading.current ?? checked);
    if (waiting.current) {
      // The app has not started to change, so it does not have to.
      clearTimeout(waiting.current.timer);
      waiting.current = null;
      heading.current = null;
      setAhead(null);
      return;
    }
    heading.current = next;
    setAhead(next);
    const change = () => {
      if (heading.current === next) { heading.current = null; setAhead(null); }
      setChecked(next);
    };
    if (!transition || reduced) return change();
    const start = () => {
      waiting.current = null;
      const run = transition(change, { origin: root }) as PromiseLike<unknown> | undefined;
      if (typeof run?.then !== "function") return;
      const done = () => { if (running.current === run) running.current = null; };
      running.current = run;
      run.then(done, done);
    };
    const turn = {
      change,
      timer: setTimeout(() => {
        const after = () => { if (waiting.current === turn) start(); };
        if (running.current) running.current.then(after, after);
        else after();
      }, THEME_LEAD),
    };
    waiting.current = turn;
  };
  /** Browsers report a press when a drag that began on the switch ends. */
  const dragged = useRef(false);
  const press = (event: GestureResponderEvent) => {
    if (dragged.current) return;
    onPress?.(event);
    if (!event?.defaultPrevented) toggle();
  };
  // Removed while the app was about to follow: the choice still counts.
  useEffect(() => () => {
    if (!waiting.current) return;
    clearTimeout(waiting.current.timer);
    waiting.current.change();
    waiting.current = null;
  }, []);

  const drawing = <SceneContext.Provider value={scene}><Art words={{ light: words?.light ?? "Light", dark: words?.dark ?? "Dark" }} /></SceneContext.Provider>;
  const button = (
    <Pressable
      accessibilityRole="switch"
      {...props}
      ref={refs}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ ...props.accessibilityState, checked: shown }}
      {...(Platform.OS === "web" ? { "aria-checked": shown } : null)}
      disabled={disabled}
      scale={look === "liquid" ? "none" : track ? "control" : "icon"}
      light={!track}
      radius={radius}
      onPress={press}
      style={[{ width, height, borderRadius: radius, alignItems: "center", justifyContent: "center", flexShrink: 0 }, disabled ? { opacity: theme.opacity.disabled } : null, style]}
    >
      {/* Drawn left to right. In a right-to-left page a track is turned over, so dark is where the line ends. */}
      <View
        pointerEvents="none"
        style={[art, { direction: "ltr" }, track && look !== "liquid" ? { borderRadius: radius, overflow: "hidden" } : null, rtl && (look === "sky" || look === "pill" || look === "liquid") ? { transform: [{ scaleX: -1 }] } : null]}
      >
        {drawing}
      </View>
    </Pressable>
  );
  return look === "liquid" ? <LiquidHold dark={shown} height={height} reduced={reduced} rtl={rtl} enabled={!disabled} dragged={dragged} onTurn={toggle}>{button}</LiquidHold> : button;
}
