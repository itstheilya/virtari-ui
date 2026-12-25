import { Platform } from "react-native";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import type { GlassLayer, GlassLayerProps } from "@virtari-packages/native-tokens";
import { BlurMaterial } from "@virtari-packages/native-surface-glass";

/** True where the system draws real Liquid Glass (iOS 26 and later). */
export const hasSystemGlass = Platform.OS === "ios" && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/** The system's Liquid Glass, tinted to the contrast floor. Where the system has none, the blur of the glass mode. */
export const LiquidMaterial: GlassLayer = function LiquidMaterial(props: GlassLayerProps) {
  if (!hasSystemGlass) return <BlurMaterial {...props} />;
  return (
    <GlassView
      pointerEvents="none"
      glassEffectStyle="regular"
      colorScheme={props.dark ? "dark" : "light"}
      tintColor={props.tint}
      isInteractive={props.interactive}
      style={props.style}
    />
  );
};
