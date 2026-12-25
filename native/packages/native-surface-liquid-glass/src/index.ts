import { pickFor, tonalSurfaces, type ColorScheme, type Material, type SurfaceMode } from "@virtari-packages/native-tokens";
import { alpha, seeThrough } from "@virtari-packages/native-surface-glass";
import { LiquidLens } from "./LiquidLens";
import { LiquidMaterial, hasSystemGlass } from "./LiquidMaterial";

/*
 * The share of the surface color that keeps primary ink at 4.5:1 over black, white and any strong color
 * when nothing but this tint stands between the text and the backdrop: 0.51 in light, 0.65 in dark
 * and a little more there for the glow of the rim. The material cuts it down where the system or a filter
 * holds the tone. test/contrast.test.ts holds the numbers.
 */
export const LIQUID_FLOOR = { light: 0.52, dark: 0.68 } as const;

/** A soft low shadow under a card, a longer one under a bar, a wide one under what opens over the page. */
function liquidShadows(scheme: ColorScheme) {
  const dark = scheme !== "light";
  const ink = (a: number) => (dark ? `rgba(0, 0, 0, ${Math.min(1, a * 3).toFixed(2)})` : `rgba(18, 22, 37, ${a})`);
  return {
    surface: `0px 6px 16px -4px ${ink(0.08)}`,
    navigation: `0px 12px 32px -8px ${ink(0.14)}`,
    overlay: `0px 16px 36px 0px ${ink(0.08)}, 0px 26px 56px 0px ${ink(0.08)}`,
  };
}

/** Everything is clear glass with a lit rim: cards, bars, overlays, and the controls and fields on the page. */
export const liquidGlass: SurfaceMode = {
  name: "liquid-glass",
  material: LiquidMaterial,
  glassControls: true,
  lens: LiquidLens,
  table(scheme, n, plain) {
    const pick = pickFor(scheme), tonal = tonalSurfaces(scheme, n), cast = liquidShadows(scheme);
    const floor = LIQUID_FLOOR[scheme === "light" ? "light" : "dark"];
    // Clear glass has no drawn border, and its rim belongs to the material: the system's glass and the
    // Android lens light their own, the others draw it over the tint, where a rim on `Surface` would be covered.
    const sheet = (base: Material, shadow: string | null): Material => {
      const made = seeThrough(scheme, n, plain, "liquid", floor, base, shadow ?? "");
      return plain ? made : { ...made, border: null, rim: null, shadow };
    };
    // The system's glass casts the short shadow of a card or a bar itself. The wide one of an overlay is ours everywhere.
    const low = (shadow: string) => (hasSystemGlass ? null : shadow);
    return {
      canvas: pick(n[2], n[1]),
      surface: sheet(tonal.surface, low(cast.surface)),
      navigation: sheet(tonal.navigation, low(cast.navigation)),
      overlay: sheet(tonal.overlay, cast.overlay),
      field: plain ? tonal.field : { fill: alpha(pick(n[1], n[2]), 0.82), cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
    };
  },
};

export { LIQUID_OPTICS, LiquidMaterial, hasSystemGlass, liquidRim } from "./LiquidMaterial";
export { LiquidLens } from "./LiquidLens";
export { androidGlass, type AndroidGlassKind } from "./AndroidGlass";
