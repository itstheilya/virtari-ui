import { Platform } from "react-native";
import {
  breakpoints, colors, durations, easings, elevation, focusRing, fontSizes, fontWeights, layers, layout,
  leading, opacity, palettes, pointerSizes, radii, shadows, space, spacing, springLaws, stateOpacity, tracking,
} from "./generated";
import { tonal, type SurfaceMode, type SurfaceTable } from "./surfaces";

/** iOS has no family called "monospace". */
const SYSTEM_MONO = Platform.OS === "ios" ? "ui-monospace" : "monospace";

export type ColorScheme = "light" | "dark" | "dark-oled";
export type RadiusMode = "sharp" | "soft" | "round" | "pill";
/** The name of a surface mode, as `theme.surfaceStyle` reports it. Every mode but `tonal` is a `native-surface-<mode>` package. */
export type SurfaceStyle = "tonal" | "bordered" | "elevated" | "glass" | "liquid-glass" | "crystal-glass";
/** `touch` lifts the control ramp to finger size. `compact` is the web pointer ramp, for tablets with a trackpad. */
export type Density = "touch" | "compact";

export type Intent = "primary" | "success" | "warning" | "danger" | "info" | "accent";
export type ControlSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
export type TextSize = keyof typeof fontSizes;
export type FontWeight = keyof typeof fontWeights;

type Widen<T> = { readonly [K in keyof T]: T[K] extends string ? string : T[K] extends number ? number : Widen<T[K]> };

export type ColorName = keyof typeof colors.light;
export type ThemeColors = Readonly<Record<ColorName, string>>;
export type Palettes = Widen<typeof palettes.light>;
export type RadiusName = keyof typeof radii.soft;
export type SpringName = keyof typeof springLaws;

/** React Native does not synthesize weights of a custom family on Android, so a family names one file per weight. */
export type FontFamily = string | Partial<Record<FontWeight, string>>;

export type ColorOverrides = Partial<Record<ColorName, string>>;
/** `dark-oled` starts from `dark`. */
export type SchemeColorOverrides = Partial<Record<ColorScheme, ColorOverrides>>;

export interface ThemeOptions {
  scheme?: ColorScheme;
  radius?: RadiusMode;
  /** A mode object: `tonal` from here, or `bordered`, `elevated`, `glass`, `liquidGlass` from their `native-surface-<mode>` package. Tonal when left out. */
  surfaceStyle?: SurfaceMode;
  density?: Density;
  /**
   * Brand overrides by role name, such as `{ primarySolid: "#6b46ff", onPrimary: "#ffffff" }`, for every scheme,
   * or one map per scheme: `{ light: {…}, dark: {…} }`. `createBrand` in `native-color-engine` makes the second form.
   */
  colors?: ColorOverrides | SchemeColorOverrides;
  fonts?: { sans?: FontFamily; mono?: FontFamily };
  highContrast?: boolean;
  /** Turns glass fills solid. */
  reduceTransparency?: boolean;
}

/* Finger-sized ramp. Same names as the web, so `size="md"` stays the default everywhere. */
const touchSizes = { "2xs": 32, xs: 36, sm: 40, md: 44, lg: 48, xl: 52, "2xl": 56, "3xl": 64 } as const;

export interface TypeStyle {
  fontFamily?: string;
  fontWeight: "400" | "500" | "600" | "700";
  fontSize: number;
  lineHeight: number;
}

export interface Theme {
  readonly scheme: ColorScheme;
  readonly isDark: boolean;
  readonly radiusMode: RadiusMode;
  readonly surfaceStyle: SurfaceStyle;
  readonly density: Density;
  /** Semantic roles. `--vds-color-text-muted` is `color.textMuted`. */
  readonly color: ThemeColors;
  /** Numbered steps, for building tokens only. Application code uses `color`. */
  readonly palette: Palettes;
  /** Canvas, panels, bars, overlays and fields for the surface style. `--vds-overlay-bg` is `surface.overlay.fill`. Paint them with `Surface` and `FieldFrame`. */
  readonly surface: SurfaceTable;
  /** `--vds-space-2-5` is `space[2.5]`. */
  readonly space: typeof space;
  /** Relationship spacing. `--vds-slot-gap` is `spacing.slotGap`. */
  readonly spacing: typeof spacing;
  /** Control heights for the current density. */
  readonly size: Readonly<Record<ControlSize, number>>;
  /** The smallest side a pressable may have, met with `hitSlop` where the drawing is smaller. */
  readonly targetMin: number;
  readonly radius: Readonly<Record<RadiusName, number>>;
  readonly shadow: typeof shadows;
  readonly elevation: typeof elevation;
  readonly layer: typeof layers;
  readonly layout: typeof layout;
  readonly breakpoint: typeof breakpoints;
  readonly focusRing: typeof focusRing;
  readonly opacity: typeof opacity;
  readonly stateOpacity: typeof stateOpacity;
  readonly fontSize: typeof fontSizes;
  readonly fontWeight: typeof fontWeights;
  readonly leading: typeof leading;
  readonly tracking: typeof tracking;
  readonly duration: typeof durations;
  readonly easing: typeof easings;
  /** Complete text style for a size, weight and line height. */
  type(size: TextSize | number, weight?: FontWeight, lineHeight?: keyof typeof leading | number, family?: "sans" | "mono"): TypeStyle;
}

const SCHEMES: readonly ColorScheme[] = ["light", "dark", "dark-oled"];

/** The overrides one scheme gets from either form of `colors`. */
export function colorsFor(colors: ThemeOptions["colors"], scheme: ColorScheme): ColorOverrides {
  if (!colors) return {};
  if (!SCHEMES.some((name) => name in colors)) return colors as ColorOverrides;
  const map = colors as SchemeColorOverrides;
  return scheme === "dark-oled" ? { ...map.dark, ...map["dark-oled"] } : map[scheme] ?? {};
}

/** Lays `over` on `under`, whichever forms they come in. */
export function mergeColors(under: ThemeOptions["colors"], over: ThemeOptions["colors"]): SchemeColorOverrides {
  return Object.fromEntries(SCHEMES.map((scheme) => [scheme, { ...colorsFor(under, scheme), ...colorsFor(over, scheme) }]));
}

const cache = new Map<string, Theme>();
/** Enough for every scope of an app, and a bound for one that tries colors live. */
const CACHE_LIMIT = 64;

/* A mode holds functions, which JSON drops, so the cache key carries a number that is the mode object's own. */
const modeIds = new WeakMap<SurfaceMode, number>();
let nextModeId = 1;
function modeId(mode: SurfaceMode): number {
  let id = modeIds.get(mode);
  if (!id) modeIds.set(mode, (id = nextModeId++));
  return id;
}

/**
 * In round and pill a table is as round as a surface. The web holds it at 8 pixels for its scrollbar and sticky header;
 * here the frame clips its cells.
 */
const corners = (mode: keyof typeof radii) => (mode === "round" || mode === "pill" ? { ...radii[mode], dataTable: radii[mode].surface } : radii[mode]);

export function createTheme(options: ThemeOptions = {}): Theme {
  const mode = options.surfaceStyle ?? tonal;
  if (typeof mode?.table !== "function") throw new Error("surfaceStyle takes a mode object, such as `glass` from @virtari-packages/native-surface-glass, not its name.");
  const key = JSON.stringify({ ...options, surfaceStyle: modeId(mode) });
  const known = cache.get(key);
  if (known) return known;

  const { scheme = "light", radius = "soft", density = "touch", highContrast = false, reduceTransparency = false } = options;
  const surfaceStyle = mode.name;
  const palette = palettes[scheme] as Palettes;
  const overrides = colorsFor(options.colors, scheme);
  const color = {
    ...colors[scheme],
    // Step 9 of the light warning ramp is 2.6:1 on the canvas. Ink and boundaries need 3:1.
    ...(scheme === "light" ? { iconWarning: palette.warning[11], borderWarningStrong: palette.warning[11], ringWarning: palette.warning[11] } : null),
    ...overrides,
  } as ThemeColors;
  // Solid focus rings and links follow a rebranded primary unless they are set themselves.
  if (overrides.primarySolid) {
    Object.assign(color, {
      ring: overrides.ring ?? overrides.primarySolid,
      borderFocus: overrides.borderFocus ?? overrides.primarySolid,
    });
  }

  const table = mode.table(scheme, palette.neutral, highContrast || reduceTransparency);
  const surface: SurfaceTable = highContrast
    ? {
        ...table,
        surface: { ...table.surface, border: color.textMuted, solidBorder: color.textMuted },
        navigation: { ...table.navigation, border: color.textMuted, solidBorder: color.textMuted },
        overlay: { ...table.overlay, border: color.textMuted, solidBorder: color.textMuted },
        field: { ...table.field, cue: "border", line: color.textMuted, lineHover: color.text },
      }
    : table;

  const family = (kind: "sans" | "mono", weight: FontWeight) => {
    const chosen = options.fonts?.[kind];
    return typeof chosen === "string" ? chosen : chosen?.[weight] ?? chosen?.normal ?? (kind === "mono" ? SYSTEM_MONO : undefined);
  };

  const theme: Theme = {
    scheme,
    isDark: scheme !== "light",
    radiusMode: radius,
    surfaceStyle,
    density,
    color,
    palette,
    surface,
    space,
    spacing,
    size: density === "touch" ? touchSizes : pointerSizes,
    targetMin: density === "touch" ? 44 : 24,
    radius: mode.radius && options.radius === undefined ? { ...corners(radius), ...mode.radius } : corners(radius),
    shadow: shadows,
    elevation,
    layer: layers,
    layout,
    breakpoint: breakpoints,
    focusRing,
    opacity,
    stateOpacity,
    fontSize: fontSizes,
    fontWeight: fontWeights,
    leading,
    tracking,
    duration: durations,
    easing: easings,
    type(size, weight = "normal", lineHeight = "normal", kind = "sans") {
      const fontSize = typeof size === "number" ? size : fontSizes[size];
      const ratio = typeof lineHeight === "number" ? lineHeight : leading[lineHeight];
      const fontFamily = family(kind, weight);
      return {
        ...(fontFamily ? { fontFamily } : null),
        fontWeight: fontWeights[weight],
        fontSize,
        lineHeight: Math.round(fontSize * ratio),
      };
    },
  };
  if (cache.size >= CACHE_LIMIT) cache.delete(cache.keys().next().value!);
  cache.set(key, theme);
  return theme;
}
