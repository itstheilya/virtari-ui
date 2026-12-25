import { pickFor, solidMaterial, surfaceShadows, type SurfaceMode } from "@virtari-packages/native-tokens";

/** Separates by line: one fill for canvas and surfaces, a quiet border on containers and a 3:1 border on fields. */
export const bordered: SurfaceMode = {
  name: "bordered",
  table(scheme, n) {
    const pick = pickFor(scheme);
    return {
      canvas: n[1],
      surface: solidMaterial(n[1], n[6], null),
      navigation: solidMaterial(n[1], n[6], null),
      overlay: solidMaterial(pick(n[1], n[2]), n[6], surfaceShadows(scheme).md),
      field: { fill: n[1], cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
    };
  },
};
