import { pickFor, surfaceShadows, tonalSurfaces, type SurfaceMode } from "@virtari-packages/native-tokens";
import { alpha, seeThrough } from "@virtari-packages/native-surface-glass";
import { LiquidMaterial } from "./LiquidMaterial";

/** Blur with a bright rim: thick glass on content and fields, thin glass on the bars and overlays that float. */
export const liquidGlass: SurfaceMode = {
  name: "liquid-glass",
  material: LiquidMaterial,
  table(scheme, n, plain) {
    const pick = pickFor(scheme), shadow = surfaceShadows(scheme), tonal = tonalSurfaces(scheme, n);
    return {
      canvas: pick(n[2], n[1]),
      // Content is blurred glass with the liquid edge. The thin material is for what floats above it.
      surface: plain ? seeThrough(scheme, n, plain, "glass", 0.82, tonal.surface, shadow.md) : { ...seeThrough(scheme, n, plain, "liquid", 0.82, tonal.surface, shadow.md), kind: "glass" },
      // Thin, so `Surface` allows only primary ink on it.
      navigation: seeThrough(scheme, n, plain, "liquid", 0.66, tonal.navigation, shadow.lg),
      overlay: seeThrough(scheme, n, plain, "liquid", 0.66, tonal.overlay, shadow.xl),
      field: plain ? tonal.field : { fill: alpha(pick(n[1], n[2]), 0.82), cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
    };
  },
};

export { LiquidMaterial, hasSystemGlass } from "./LiquidMaterial";
