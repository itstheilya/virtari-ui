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
