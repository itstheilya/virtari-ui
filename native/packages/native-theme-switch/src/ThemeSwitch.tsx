import { useMemo, useRef, type RefObject } from "react";
import { Platform, View, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";
import { useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { mergeRefs, useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { LOOKS, SceneContext, type Scene } from "./looks";
import { TRACKS, switchBox, type ThemeSwitchLook, type ThemeSwitchSize, type ThemeSwitchWords } from "./ThemeSwitch.tokens";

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
  size?: ThemeSwitchSize;
  /** What `useThemeTransition` of `native-theme-transition` returns. The change then runs inside it, from this switch. */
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
  /** Where a change that is still on its way will land, so a quick second press turns it back. */
  const heading = useRef<boolean | null>(null);
  const { width, height, radius } = switchBox(theme, look, size);
  const track = look in TRACKS;
  const art = track ? { width, height } : { width: Math.round(height * 0.55), height: Math.round(height * 0.55) };
  const scene = useMemo<Scene>(() => ({ dark: checked, reduced, ...art, ink: theme.color.text }), [checked, reduced, art.width, art.height, theme]); // eslint-disable-line react-hooks/exhaustive-deps
  const Art = LOOKS[look];

  return (
    <Pressable
      accessibilityRole="switch"
      {...props}
      ref={refs}
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ ...props.accessibilityState, checked }}
      {...(Platform.OS === "web" ? { "aria-checked": checked } : null)}
      disabled={disabled}
      scale={track ? "control" : "icon"}
      light={!track}
      radius={radius}
      onPress={(event: GestureResponderEvent) => {
        onPress?.(event);
        if (event?.defaultPrevented) return;
        const next = !(heading.current ?? checked);
        heading.current = next;
        const update = () => {
          if (heading.current === next) heading.current = null;
          setChecked(next);
        };
        if (transition) transition(update, { origin: root });
        else update();
      }}
      style={[{ width, height, borderRadius: radius, alignItems: "center", justifyContent: "center", flexShrink: 0 }, disabled ? { opacity: theme.opacity.disabled } : null, style]}
    >
      {/* Drawn left to right. In a right-to-left page a track is turned over, so dark is where the line ends. */}
      <View
        pointerEvents="none"
        style={[art, { direction: "ltr" }, track && look !== "liquid" ? { borderRadius: radius, overflow: "hidden" } : null, rtl && (look === "sky" || look === "pill" || look === "liquid") ? { transform: [{ scaleX: -1 }] } : null]}
      >
        <SceneContext.Provider value={scene}><Art words={{ light: words?.light ?? "Light", dark: words?.dark ?? "Dark" }} /></SceneContext.Provider>
      </View>
    </Pressable>
  );
}
