import { pickFor, surfaceShadows, tonalSurfaces, type SurfaceMode } from "@virtari-packages/native-tokens";
import { BlurMaterial } from "./BlurMaterial";
import { seeThrough } from "./seeThrough";

/** Separates by blur: panels, bars and overlays are translucent over the app's own backdrop. Fields stay tonal. */
export const glass: SurfaceMode = {
  name: "glass",
  material: BlurMaterial,
  table(scheme, n, plain) {
    const pick = pickFor(scheme), shadow = surfaceShadows(scheme), tonal = tonalSurfaces(scheme, n);
    return {
      canvas: pick(n[2], n[1]),
      surface: seeThrough(scheme, n, plain, "glass", 0.82, tonal.surface, shadow.md),
      navigation: seeThrough(scheme, n, plain, "glass", 0.82, tonal.navigation, shadow.md),
      overlay: seeThrough(scheme, n, plain, "glass", 0.82, tonal.overlay, shadow.lg),
      field: tonal.field,
    };
  },
};

export { BlurMaterial } from "./BlurMaterial";
export { alpha, seeThrough } from "./seeThrough";
