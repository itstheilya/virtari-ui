import { pickFor, solidMaterial, surfaceShadows, type SurfaceMode } from "@virtari-packages/native-tokens";

/** Separates by shadow. In dark a lighter surface and a top light show the height as well, and OLED adds an edge. */
export const elevated: SurfaceMode = {
  name: "elevated",
  table(scheme, n) {
    const pick = pickFor(scheme), shadow = surfaceShadows(scheme);
    const topLight = scheme !== "light" ? "inset 0px 1px 0px 0px rgba(255, 255, 255, 0.06)" : null;
    const oledEdge = scheme === "dark-oled" ? "rgba(255, 255, 255, 0.08)" : null;
    return {
      canvas: pick(n[2], n[1]),
      surface: solidMaterial(pick(n[1], n[3]), oledEdge, shadow.sm, topLight),
      navigation: solidMaterial(pick(n[1], n[3]), oledEdge, shadow.sm, topLight),
      overlay: solidMaterial(pick(n[1], n[4]), oledEdge, shadow.lg, topLight),
      field: { fill: pick(n.a3, n[2]), cue: "line", line: n.a9, lineHover: n.a10, shadow: shadow.xs },
    };
  },
};
