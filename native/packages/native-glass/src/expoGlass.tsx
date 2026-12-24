import { Platform, StyleSheet, View, type ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import type { GlassLayer, GlassLayerProps } from "@virtari-packages/native-core";

/** True where the system draws real Liquid Glass (iOS 26 and later). */
export const hasSystemGlass = Platform.OS === "ios" && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/**
 * The glass material for `<VirtariProvider glass={expoGlass}>`.
 *
 * iOS 26: the system's Liquid Glass, tinted to the contrast floor. Earlier iOS
 * and web: a blur under the same tint. Android: a nearly opaque tint, because its
 * blur needs the content wrapped in a target view and costs frames.
 */
export const expoGlass: GlassLayer = function ExpoGlass({ kind, dark, tint, interactive, style }: GlassLayerProps) {
  if (hasSystemGlass) {
    return (
      <GlassView
        pointerEvents="none"
        glassEffectStyle="regular"
        colorScheme={dark ? "dark" : "light"}
        tintColor={tint}
        isInteractive={interactive}
        style={style}
      />
    );
  }
  if (Platform.OS === "android") {
    const [, r, g, b, a] = tint.match(/(\d+), (\d+), (\d+), ([\d.]+)/) ?? [];
    return <View pointerEvents="none" style={[style, { backgroundColor: r ? `rgba(${r}, ${g}, ${b}, ${Math.max(0.94, Number(a))})` : tint }]} />;
  }
  if (Platform.OS === "web") {
    const blur = { backdropFilter: kind === "liquid" ? "blur(28px) saturate(180%)" : "blur(20px) saturate(160%)", backgroundColor: tint } as ViewStyle;
    return <View pointerEvents="none" style={[style, blur]} />;
  }
  return (
    <View pointerEvents="none" style={style}>
      <BlurView intensity={kind === "liquid" ? 70 : 50} tint={dark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />
    </View>
  );
};
