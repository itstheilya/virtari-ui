import { View } from "react-native";
import { tonalSurfaces, type GlassLayerProps, type SurfaceMode } from "@virtari-packages/native-core";

/** A stand-in for the liquid glass mode: glass controls, and a layer that shows what it was given. */
export const glassMode: SurfaceMode = {
  name: "liquid-glass",
  glassControls: true,
  material: ({ piece, dye, radius }: GlassLayerProps) => <View testID={`glass-${piece}`} accessibilityHint={dye} accessibilityValue={{ now: radius }} />,
  table: (scheme, neutral) => {
    const table = tonalSurfaces(scheme, neutral);
    return { ...table, surface: { ...table.surface, kind: "glass" }, navigation: { ...table.navigation, kind: "liquid" } };
  },
};
export const glass = { motion: "full", surfaceStyle: glassMode } as const;
