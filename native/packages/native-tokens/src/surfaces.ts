import type { ComponentType } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import type { ColorScheme, RadiusName, SurfaceStyle } from "./createTheme";
import type { palettes } from "./generated";

/*
 * A surface mode answers one question: how does a surface separate from what is
 * behind it? Tonal, the default, does it by lightness and lives here. Bordered (line),
 * elevated (shadow), glass (blur) and liquid glass (blur with a bright rim) are packages
 * of their own, `native-surface-<mode>`, so an app ships only the mode it uses. Each
 * exports one `SurfaceMode` for `surfaceStyle` on `VirtariProvider` or `ThemeScope`.
 */
export type Neutral = { readonly [K in keyof typeof palettes.light.neutral]: string };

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

/**
 * Which piece of glass is drawn. A `control` (button, field, track) stays clear and bends what is behind it
 * at the rim, and so does a `bar`, which stays on the screen while the page moves under it. A `card` lies on the page and bends deeper. What opens over the page is frosted: a `pane` (a menu)
 * covers the least, a `notice` (a toast) more, a `sheet` (a dialog, a drawer) the most.
 */
export type GlassPiece = "control" | "bar" | "card" | "pane" | "notice" | "sheet";

export interface GlassLayerProps {
  kind: Exclude<MaterialKind, "solid">;
  /** Default `card`. A mode with one look for all of them ignores it. */
  piece?: GlassPiece;
  dark: boolean;
  radius: number;
  /** Translucent fill that keeps text readable over any content. The layer must draw it. */
  tint: string;
  /** Translucent color of a state (selected, soft) laid into the glass. */
  dye?: string;
  interactive?: boolean;
  style: StyleProp<ViewStyle>;
}
/** Draws the blurred material behind a glass surface. A glass mode brings its own. */
export type GlassLayer = ComponentType<GlassLayerProps>;

export interface GlassLensProps {
  /** 0 is at rest, 1 is lifted. A Reanimated shared value; it may overshoot a little either way. */
  lift: { value: number };
  dark: boolean;
  radius: number;
  /** How large it shows what lies under it, where the lens is ours to draw. Default 1.12. Below 1 it draws it in. */
  zoom?: number;
  /** Fills the shape it is given, which moves and stretches. */
  style: StyleProp<ViewStyle>;
}
/**
 * The drop of clear glass a selection becomes while it is held or travels. It is drawn above the labels
 * and bends them, takes no touches, and shows nothing at rest.
 */
export type GlassLens = ComponentType<GlassLensProps>;

/** One surface mode: what `surfaceStyle` takes. Tonal is `tonal`; the others come from `native-surface-<mode>`. */
export interface SurfaceMode {
  /** What `theme.surfaceStyle` reports. */
  readonly name: SurfaceStyle;
  /** The surface table for a scheme and its neutral ramp. `plain` asks for opaque values: Reduce Transparency or high contrast is on. */
  table(scheme: ColorScheme, neutral: Neutral, plain: boolean): SurfaceTable;
  /** What draws the blur of a glass mode. `Surface` paints the opaque stand-in where there is none. */
  readonly material?: GlassLayer;
  /** Controls, fields and tracks are drawn with `material` too, not only surfaces. */
  readonly glassControls?: boolean;
  /** What a travelling selection or a held knob turns into. */
  readonly lens?: GlassLens;
  /** Corners the mode asks for, by role. A `radius` given to the provider wins over all of them. */
  readonly radius?: Partial<Readonly<Record<RadiusName, number>>>;
}

/** Light or dark value for a scheme. */
export const pickFor = (scheme: ColorScheme) => {
  const dark = scheme !== "light";
  return (light: string, inDark: string) => (dark ? inDark : light);
};

/** The shadow ramp every mode casts from. */
export function surfaceShadows(scheme: ColorScheme) {
  const dark = scheme !== "light";
  const ink = (a: number) => (dark ? `rgba(0, 0, 0, ${Math.min(1, a * 3).toFixed(2)})` : `rgba(18, 22, 37, ${a})`);
  return {
    xs: `0px 1px 2px 0px ${ink(0.06)}`,
    sm: `0px 1px 2px 0px ${ink(0.08)}, 0px 2px 6px 0px ${ink(0.06)}`,
    md: `0px 2px 4px 0px ${ink(0.08)}, 0px 8px 20px 0px ${ink(0.08)}`,
    lg: `0px 4px 8px 0px ${ink(0.08)}, 0px 16px 36px 0px ${ink(0.12)}`,
    xl: `0px 6px 12px 0px ${ink(0.08)}, 0px 24px 56px 0px ${ink(0.16)}`,
  };
}

export const solidMaterial = (fill: string, border: string | null, cast: string | null, rim: string | null = null): Material =>
  ({ kind: "solid", fill, solid: fill, border, solidBorder: border, rim, shadow: cast });

/** The tonal table. The glass modes fall back to it. */
export function tonalSurfaces(scheme: ColorScheme, n: Neutral): SurfaceTable {
  const pick = pickFor(scheme);
  return {
    // Canvas and surfaces sit two gray steps apart (1.1:1 or more): light 3 under 1, dark 1 under 3.
    canvas: pick(n[3], n[1]),
    surface: solidMaterial(pick(n[1], n[3]), null, null),
    navigation: solidMaterial(pick(n[1], n[3]), null, null),
    overlay: solidMaterial(pick(n[1], n[4]), null, surfaceShadows(scheme).lg),
    field: { fill: n.a3, cue: "line", line: n.a9, lineHover: n.a10, shadow: null },
  };
}

/** Separates by lightness. The default when `surfaceStyle` is not given. */
export const tonal: SurfaceMode = { name: "tonal", table: tonalSurfaces };
