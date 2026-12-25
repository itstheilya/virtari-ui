import { pickFor, tonalSurfaces, type ColorScheme, type Material, type SurfaceMode } from "@virtari-packages/native-tokens";
import { alpha, seeThrough } from "@virtari-packages/native-surface-glass";
import { LiquidLens } from "./LiquidLens";
import { Platform } from "react-native";
import { HybridMaterial, LiquidMaterial, hasSystemGlass } from "./LiquidMaterial";

/*
 * The share of the surface color that keeps text, and the 88% ink muted text takes, at 4.5:1 over black, white and any strong color
 * when nothing but this tint stands between the text and the backdrop, with the
 * glow of the rim counted. The material cuts it down where the system or a filter
 * holds the tone. test/contrast.test.ts holds the numbers.
 */
export const LIQUID_FLOOR = { light: 0.56, dark: 0.72 } as const;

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

const liquidMode = (hybrid: boolean): SurfaceMode => ({
  name: "liquid-glass",
  material: hybrid ? HybridMaterial : LiquidMaterial,
  glassControls: true,
  lens: LiquidLens,
  // Liquid glass is round, as on the web: capsule controls, 24 point boxes of text, 28 point cards.
  radius: {
    button: 9999, buttonGroup: 9999, toggle: 9999, copyButton: 9999, input: 9999, dateField: 9999, segmented: 9999, tabsTrigger: 9999, bottomNav: 9999, navItem: 9999, action: 9999, controlAction: 9999, paginationButton: 9999, toastAction: 9999,
    control: 24, textarea: 24, surface: 24, alert: 24, command: 24, selectContent: 24, dateContent: 24, card: 28, checkboxCard: 28, radioCard: 28, dialog: 28, alertDialog: 28, colorPicker: 28, drawer: 28, toast: 28,
  },
  table(scheme, n, plain) {
    const pick = pickFor(scheme), tonal = tonalSurfaces(scheme, n), cast = liquidShadows(scheme);
    const floor = LIQUID_FLOOR[scheme === "light" ? "light" : "dark"];
    // Clear glass has no drawn border, and its rim belongs to the material: the system's glass and the
    // Android lens light their own, the others draw it over the tint, where a rim on `Surface` would be covered.
    const sheet = (base: Material, shadow: string | null): Material => {
      const made = seeThrough(scheme, n, plain, "liquid", floor, base, shadow ?? "");
      return plain ? made : { ...made, border: null, rim: null, shadow };
    };
    // The system's glass casts the short shadow of a card or a bar itself, and a card of the hybrid is not made of it.
    // The wide one of an overlay is ours everywhere.
    const low = (shadow: string) => (hasSystemGlass ? null : shadow);
    return {
      canvas: pick(n[2], n[1]),
      surface: sheet(tonal.surface, hybrid ? cast.surface : low(cast.surface)),
      navigation: sheet(tonal.navigation, low(cast.navigation)),
      overlay: sheet(tonal.overlay, cast.overlay),
      field: plain ? tonal.field : { fill: alpha(pick(n[1], n[2]), 0.82), cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
    };
  },
});

/**
 * Live glass where it shows most, light glass where the page scrolls: the drop of a held or travelling selection bends
 * what is under it, bars and what opens over the page are blurred, and controls, fields, tracks and cards are a tint with a lit rim.
 */
export const liquidGlassHybrid: SurfaceMode = liquidMode(true);

/** Everything is live glass with a lit rim: cards, bars, overlays, and the controls and fields on the page. Every glass in view is drawn again while the page scrolls. */
export const liquidGlassFull: SurfaceMode = liquidMode(false);

const touch = Platform.OS !== "web" || (typeof matchMedia === "function" && matchMedia("(hover: none) and (pointer: coarse)").matches);

/** Liquid glass, as heavy as the device should carry: the hybrid on phones and tablets, the full one on the web with a mouse. */
export const liquidGlass: SurfaceMode = touch ? liquidGlassHybrid : liquidGlassFull;

export { HybridMaterial, LIQUID_OPTICS, LiquidMaterial, hasSystemGlass, liquidRim } from "./LiquidMaterial";
export { LiquidLens } from "./LiquidLens";
export { ANDROID_GLASS_FROST, ANDROID_GLASS_OVER_TEXT, androidGlass, type AndroidGlassKind } from "./AndroidGlass";
