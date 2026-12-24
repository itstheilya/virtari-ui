import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AccessibilityInfo, I18nManager, Platform, StyleSheet, View, useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { createTheme, type ThemeOptions } from "@virtari-packages/native-tokens";
import { PortalHost } from "./portal";
import { GlassLayerContext, type GlassLayer } from "./surface";
import { EnvironmentContext, directionProps, type Direction, type Environment } from "./theme";

export interface VirtariProviderProps extends Omit<ThemeOptions, "scheme" | "highContrast" | "reduceTransparency"> {
  /** `system` follows the device. */
  theme?: "system" | NonNullable<ThemeOptions["scheme"]>;
  /** Defaults to the device's layout direction. */
  dir?: Direction;
  /** `system` follows the device's Reduce Motion setting. */
  motion?: "system" | "full" | "reduced";
  /** What draws glass, from `@virtari-packages/native-glass`. Without it glass surfaces are solid. */
  glass?: GlassLayer;
  children?: ReactNode;
}

type Setting = "reduceMotionChanged" | "reduceTransparencyChanged" | "highTextContrastChanged" | "darkerSystemColorsChanged";

function useSetting(read: (() => Promise<boolean>) | undefined, event: Setting, enabled = true) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!enabled || !read) return;
    let live = true;
    read().then((value) => { if (live) setOn(!!value); }, () => {});
    const subscription = AccessibilityInfo.addEventListener(event, (value) => setOn(!!value));
    return () => { live = false; subscription?.remove?.(); };
  // The reader is a static platform function.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, enabled]);
  return enabled && on;
}

/** Theme, gestures, safe areas and the place overlays are drawn. Put one at the root of the app. */
export function VirtariProvider({ theme: wanted = "system", dir, motion = "system", glass, radius, surfaceStyle, density, colors, fonts, children }: VirtariProviderProps) {
  const device = useColorScheme();
  const ios = Platform.OS === "ios", android = Platform.OS === "android";
  const systemReduced = useSetting(AccessibilityInfo.isReduceMotionEnabled, "reduceMotionChanged", motion === "system");
  const reduceTransparency = useSetting(AccessibilityInfo.isReduceTransparencyEnabled, "reduceTransparencyChanged", ios);
  const darkerColors = useSetting(AccessibilityInfo.isDarkerSystemColorsEnabled, "darkerSystemColorsChanged", ios);
  const contrastText = useSetting(AccessibilityInfo.isHighTextContrastEnabled, "highTextContrastChanged", android);
  const highContrast = darkerColors || contrastText;
  const scheme = wanted === "system" ? (device === "dark" ? "dark" : "light") : wanted;
  const direction: Direction = dir ?? (I18nManager.isRTL ? "rtl" : "ltr");
  const reducedMotion = motion === "reduced" || (motion === "system" && systemReduced);

  const environment = useMemo<Environment>(() => {
    const options: ThemeOptions = { scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency };
    return { options, theme: createTheme(options), direction, reducedMotion };
  }, [scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency, direction, reducedMotion]);

  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <EnvironmentContext.Provider value={environment}>
          <GlassLayerContext.Provider value={glass ?? null}>
            <View
              style={[styles.fill, { direction, backgroundColor: environment.theme.surface.canvas }]}
              {...directionProps(direction)}
            >
              <PortalHost>{children}</PortalHost>
            </View>
          </GlassLayerContext.Provider>
        </EnvironmentContext.Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
