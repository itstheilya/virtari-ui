import type { ColorScheme, SurfaceStyle } from "./createTheme";
import type { palettes } from "./generated";

/*
 * The surface modes. Each answers one question: how does a surface separate from
 * what is behind it? Tonal by lightness, bordered by line, elevated by shadow,
 * glass by blur, and liquid glass by blur with a bright rim, thinner on the bars and overlays that float.
 * The opacities are floors, calculated so text keeps 4.5:1 over any backdrop: 82% for
 * muted text, 66% for primary text alone. The web gets by with less on content, because
 * it filters the tone of the backdrop, which no native blur can. test/glass.test.ts holds them.
 */
type Neutral = { readonly [K in keyof typeof palettes.light.neutral]: string };

export type SurfaceRole = "surface" | "navigation" | "overlay";
/** `solid` paints `fill`. `glass` and `liquid` put `fill` over a blurred backdrop and use `solid` where they cannot. */
export type MaterialKind = "solid" | "glass" | "liquid";
export interface Material {
  kind: MaterialKind;
  fill: string;
  /** Opaque stand-in, for Reduce Transparency, nested glass and devices without blur. */
  solid: string;
  /** Border color, or null for none. */
  border: string | null;
  /** Border of the opaque stand-in. */
  solidBorder: string | null;
  /** Inner light along the top edge, as a box shadow. */
  rim: string | null;
  shadow: string | null;
}
export interface FieldMaterial {
  fill: string;
  /** A line under the field, or a full border. It is the 3:1 cue that this is a field. */
  cue: "line" | "border";
  line: string;
  lineHover: string;
  shadow: string | null;
}
export interface SurfaceTable {
  canvas: string;
  surface: Material;
  navigation: Material;
  overlay: Material;
  field: FieldMaterial;
}

const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

export function surfaceTable(scheme: ColorScheme, style: SurfaceStyle, n: Neutral, plain: boolean): SurfaceTable {
  const dark = scheme !== "light";
  const pick = (light: string, inDark: string) => (dark ? inDark : light);
  const ink = (a: number) => (dark ? `rgba(0, 0, 0, ${Math.min(1, a * 3).toFixed(2)})` : `rgba(18, 22, 37, ${a})`);
  const shadow = {
    xs: `0px 1px 2px 0px ${ink(0.06)}`,
    sm: `0px 1px 2px 0px ${ink(0.08)}, 0px 2px 6px 0px ${ink(0.06)}`,
    md: `0px 2px 4px 0px ${ink(0.08)}, 0px 8px 20px 0px ${ink(0.08)}`,
    lg: `0px 4px 8px 0px ${ink(0.08)}, 0px 16px 36px 0px ${ink(0.12)}`,
    xl: `0px 6px 12px 0px ${ink(0.08)}, 0px 24px 56px 0px ${ink(0.16)}`,
  };
  const solid = (fill: string, border: string | null, cast: string | null, rim: string | null = null): Material =>
    ({ kind: "solid", fill, solid: fill, border, solidBorder: border, rim, shadow: cast });
  const topLight = dark ? "inset 0px 1px 0px 0px rgba(255, 255, 255, 0.06)" : null;
  const oledEdge = scheme === "dark-oled" ? "rgba(255, 255, 255, 0.08)" : null;

  const tonal: SurfaceTable = {
    canvas: n[1],
    surface: solid(n[2], null, null),
    navigation: solid(pick(n[3], n[2]), null, null),
    overlay: solid(pick(n[1], n[4]), null, shadow.lg),
    field: { fill: n.a3, cue: "line", line: n.a9, lineHover: n.a10, shadow: null },
  };
  const seeThrough = (kind: "glass" | "liquid", opacity: number, base: Material, cast: string): Material => plain
    ? { ...base, border: n[6], solidBorder: n[6] }
    : {
        kind,
        fill: alpha(pick(n[1], n[2]), opacity),
        solid: base.fill,
        border: kind === "liquid" ? (dark ? "rgba(255, 255, 255, 0.14)" : "rgba(255, 255, 255, 0.5)") : n.a3,
        solidBorder: n[6],
        rim: `inset 0px 1px 0px 0px rgba(255, 255, 255, ${pick(kind === "liquid" ? "0.9" : "0.7", kind === "liquid" ? "0.3" : "0.1")})`,
        shadow: cast,
      };

  switch (style) {
    case "bordered":
      return {
        canvas: n[1],
        surface: solid(n[1], n[6], null),
        navigation: solid(n[1], n[6], null),
        overlay: solid(pick(n[1], n[2]), n[6], shadow.md),
        field: { fill: n[1], cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
      };
    case "elevated":
      return {
        canvas: pick(n[2], n[1]),
        surface: solid(pick(n[1], n[3]), oledEdge, shadow.sm, topLight),
        navigation: solid(pick(n[1], n[3]), oledEdge, shadow.sm, topLight),
        overlay: solid(pick(n[1], n[4]), oledEdge, shadow.lg, topLight),
        field: { fill: pick(n[1], n[2]), cue: "line", line: n.a9, lineHover: n.a10, shadow: shadow.xs },
      };
    case "glass":
      return {
        canvas: pick(n[2], n[1]),
        surface: seeThrough("glass", 0.82, tonal.surface, shadow.md),
        navigation: seeThrough("glass", 0.82, tonal.navigation, shadow.md),
        overlay: seeThrough("glass", 0.82, tonal.overlay, shadow.lg),
        field: tonal.field,
      };
    case "liquid-glass":
      return {
        canvas: pick(n[2], n[1]),
        // Content is blurred glass with the liquid edge. The system material is for what floats above it.
        surface: plain ? seeThrough("glass", 0.82, tonal.surface, shadow.md) : { ...seeThrough("liquid", 0.82, tonal.surface, shadow.md), kind: "glass" },
        // Thin, so `Surface` allows only primary ink on it.
        navigation: seeThrough("liquid", 0.66, tonal.navigation, shadow.lg),
        overlay: seeThrough("liquid", 0.66, tonal.overlay, shadow.xl),
        field: plain ? tonal.field : { fill: alpha(pick(n[1], n[2]), 0.82), cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
      };
    default:
      return tonal;
  }
}
