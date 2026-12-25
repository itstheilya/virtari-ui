## native/packages/native-primitives/src/Pressable.tsx

```tsx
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

```

## native/packages/native-core/src/field.ts

```tsx
import { createContext, useContext } from "react";

/**
 * What a field tells the control inside it. `Field`, `FormItem` and the `*Field`
 * components provide it; every control reads it with `useFieldControl`.
 */
export interface FieldState {
  /** nativeID of the label, for `accessibilityLabelledBy`. */
  labelId?: string;
  /** Label words. iOS has no labelled-by relation, so controls speak this. */
  label?: string;
  /** Helper and error words, spoken as the hint. */
  description?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}
export const FieldContext = createContext<FieldState | null>(null);
export const useField = () => useContext(FieldContext);

export interface FieldControlProps {
  accessibilityLabel?: string;
  accessibilityLabelledBy?: string | string[];
  accessibilityHint?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

/** Merges a control's own props with its field. Own props win. */
export function useFieldControl(props: FieldControlProps) {
  const field = useField();
  const invalid = props.invalid ?? field?.invalid ?? false;
  const required = props.required ?? field?.required ?? false;
  return {
    invalid,
    required,
    disabled: props.disabled ?? field?.disabled ?? false,
    readOnly: props.readOnly ?? field?.readOnly ?? false,
    accessibilityProps: {
      accessibilityLabel: props.accessibilityLabel ?? field?.label,
      accessibilityLabelledBy: props.accessibilityLabelledBy ?? (props.accessibilityLabel ? undefined : field?.labelId),
      accessibilityHint: props.accessibilityHint ?? field?.description,
    },
  };
}

```

## native/packages/native-core/src/theme.tsx

```tsx
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { Platform, StyleSheet, View, type ImageStyle, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import { createTheme, mergeColors, type Theme, type ThemeOptions } from "@virtari-packages/native-tokens";
import { useSettled } from "./settled";

export type Direction = "ltr" | "rtl";

export interface Environment {
  options: ThemeOptions;
  theme: Theme;
  direction: Direction;
  /** Movement is off: springs land at once and only short fades remain. */
  reducedMotion: boolean;
}

export const EnvironmentContext = createContext<Environment | null>(null);
const fallback: Environment = { options: {}, theme: createTheme(), direction: "ltr", reducedMotion: false };

export const useEnvironment = (): Environment => useContext(EnvironmentContext) ?? fallback;
export const useTheme = (): Theme => useEnvironment().theme;
export const useReducedMotion = (): boolean => useEnvironment().reducedMotion;
/** `dir` props win over the provider. Use it for transforms and gestures; layout mirrors by itself with start and end styles. */
export const useDirection = (dir?: Direction): Direction => {
  const inherited = useEnvironment().direction;
  return dir ?? inherited;
};

/** Spread on a view to set the direction of everything inside. Web needs the attribute, native needs the style. */
export const directionProps = (direction: Direction): { dir?: Direction } => (Platform.OS === "web" ? { dir: direction } : {});

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Styles that read the theme. They are created once per theme and shared by every instance:
 *
 *   const useStyles = createStyles((t) => ({ root: { padding: t.spacing.slotGap } }));
 */
export function createStyles<T extends NamedStyles<T>>(factory: (theme: Theme) => T & NamedStyles<T>): () => T {
  const made = new WeakMap<Theme, T>();
  return function useStyles() {
    const theme = useTheme();
    let styles = made.get(theme);
    if (!styles) made.set(theme, (styles = StyleSheet.create(factory(theme)) as T));
    return styles;
  };
}

export interface ThemeScopeProps extends ThemeOptions, Pick<ViewProps, "style"> {
  dir?: Direction;
  children?: ReactNode;
}

/** Changes the theme for one part of the tree. Anything not given is inherited, and overlays opened inside keep it. */
export function ThemeScope({ children, style, dir, scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency }: ThemeScopeProps) {
  const parent = useEnvironment();
  const made = useMemo<Environment>(() => {
    const given = Object.fromEntries(
      Object.entries({ scheme, radius, surfaceStyle, density, highContrast, reduceTransparency }).filter(([, v]) => v !== undefined),
    );
    const options: ThemeOptions = {
      ...parent.options, ...given,
      ...(colors ? { colors: mergeColors(parent.options.colors, colors) } : null),
      ...(fonts ? { fonts: { ...parent.options.fonts, ...fonts } } : null),
    };
    return { ...parent, options, theme: createTheme(options), direction: dir ?? parent.direction };
  }, [parent, dir, scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency]);
  const value = useSettled(made);
  return (
    <EnvironmentContext.Provider value={value}>
      <View {...directionProps(value.direction)} style={[{ direction: value.direction }, style]}>{children}</View>
    </EnvironmentContext.Provider>
  );
}

```

## native/packages/native-icons/src/Icon.tsx

```tsx
import { createContext, useContext, type ComponentType, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";
import { useContentStyle, useDirection, useTheme, type Intent, type Theme } from "@virtari-packages/native-core";

export type IconSize = "xs" | "sm" | "md" | "lg" | "xl" | number;
export type IconColor = "current" | "default" | "muted" | "subtle" | "disabled" | Intent;
/** Any icon from `@tabler/icons-react-native` (MIT, see THIRD_PARTY_NOTICES.md), or your own SVG with the same props. */
export type IconComponent = ComponentType<{ size?: number | string; color?: string; stroke?: number | string; strokeWidth?: number | string }>;

const SIZES: Record<Exclude<IconSize, number>, number> = { xs: 12, sm: 16, md: 20, lg: 24, xl: 32 };

export interface IconDefaults {
  size?: IconSize;
  color?: IconColor;
  stroke?: number;
}
export const IconContext = createContext<IconDefaults>({});
export const useIconDefaults = () => useContext(IconContext);
export function IconProvider({ children, size, color, stroke }: IconDefaults & { children?: ReactNode }) {
  return <IconContext.Provider value={{ size, color, stroke }}>{children}</IconContext.Provider>;
}

export interface IconProps {
  icon: IconComponent;
  /** Inside a control it follows the control's size. */
  size?: IconSize;
  /** Inside a control it follows the label. */
  color?: IconColor;
  stroke?: number;
  /** Says what the icon means. Without it the icon is hidden from screen readers. */
  label?: string;
  /** Mirrors in right-to-left. For arrows and chevrons that point along the reading direction. */
  directional?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

function ink({ color }: Theme, name: IconColor | undefined, inherited: string | undefined): string {
  switch (name) {
    case undefined:
    case "current": return inherited ?? color.icon;
    case "default": return color.icon;
    case "muted": return color.iconMuted;
    case "subtle": return color.iconSubtle;
    case "disabled": return color.iconDisabled;
    default: return color[`${name}Text`];
  }
}

export function Icon({ icon: Glyph, size, color, stroke, label, directional = false, style, testID }: IconProps) {
  const theme = useTheme();
  const defaults = useIconDefaults();
  const content = useContentStyle();
  const chosen = size ?? defaults.size ?? content.iconSize ?? "md";
  const mirrored = useDirection() === "rtl" && directional;
  const px = typeof chosen === "number" ? chosen : SIZES[chosen];
  return (
    <View
      testID={testID}
      accessible={label ? true : undefined}
      accessibilityRole={label ? "image" : undefined}
      accessibilityLabel={label}
      aria-hidden={label ? undefined : true}
      importantForAccessibility={label ? "yes" : "no-hide-descendants"}
      style={[{ width: px, height: px, flexShrink: 0 }, mirrored ? { transform: [{ scaleX: -1 }] } : null, style]}
    >
      <Glyph size={px} color={ink(theme, color ?? defaults.color, content.color)} strokeWidth={stroke ?? defaults.stroke ?? 1.5} />
    </View>
  );
}

```