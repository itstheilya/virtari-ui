## native/packages/native-tokens/src/createTheme.ts

```tsx
import { Platform } from "react-native";
import {
  breakpoints, colors, durations, easings, elevation, focusRing, fontSizes, fontWeights, layers, layout,
  leading, opacity, palettes, pointerSizes, radii, shadows, space, spacing, springLaws, stateOpacity, tracking,
} from "./generated";
import { surfaceTable, type SurfaceTable } from "./surfaces";

/** iOS has no family called "monospace". */
const SYSTEM_MONO = Platform.OS === "ios" ? "ui-monospace" : "monospace";

export type ColorScheme = "light" | "dark" | "dark-oled";
export type RadiusMode = "sharp" | "soft" | "round" | "pill";
/** `glass` blurs panels too. `liquid-glass` keeps content solid and floats bars, menus and sheets above it. */
export type SurfaceStyle = "tonal" | "bordered" | "elevated" | "glass" | "liquid-glass";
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
  surfaceStyle?: SurfaceStyle;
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

export function createTheme(options: ThemeOptions = {}): Theme {
  const key = JSON.stringify(options);
  const known = cache.get(key);
  if (known) return known;

  const { scheme = "light", radius = "soft", surfaceStyle = "tonal", density = "touch", highContrast = false, reduceTransparency = false } = options;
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
      borderInputFocus: overrides.borderInputFocus ?? overrides.primarySolid,
    });
  }

  const table = surfaceTable(scheme, surfaceStyle, palette.neutral, highContrast || reduceTransparency);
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
    radius: radii[radius],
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

```

## native/packages/native-tokens/src/generated.ts

```tsx
/* Generated by native/scripts/build-tokens.mjs from packages/tokens. Do not edit. */

export const colors = {
  "light": {
    "white": "#ffffff",
    "black": "#000000",
    "bg": "#fbfcfd",
    "bgSubtle": "#f5f7fa",
    "bgMuted": "#eceef3",
    "bgDisabled": "#eceef3",
    "bgInverse": "#13161d",
    "surfaceContainerLow": "#f5f7fa",
    "surfaceContainer": "#eceef3",
    "surfaceContainerHigh": "#e3e6ec",
    "surfaceField": "rgba(0, 17, 51, 0.059)",
    "primaryContainer": "#d3e0fb",
    "onPrimaryContainer": "#041566",
    "onSurfaceVariant": "#4e535d",
    "surface": "#fbfcfd",
    "surfaceSunken": "#eceef3",
    "surfaceRaised": "#f5f7fa",
    "surfaceOverlay": "#f5f7fa",
    "surfaceHover": "rgba(0, 17, 51, 0.059)",
    "surfaceActive": "rgba(0, 22, 55, 0.09)",
    "surfaceSelected": "#e5ebf9",
    "surfaceInverse": "#13161d",
    "modeNavTonal": "#eceef3",
    "modeOverlaySolid": "#fbfcfd",
    "modeOverlayBordered": "#fbfcfd",
    "modeCanvasElevated": "#f5f7fa",
    "modeSurfaceElevated": "#fbfcfd",
    "modeFieldElevated": "#fbfcfd",
    "modeElevatedHighlight": "transparent",
    "modeElevatedOutline": "transparent",
    "modeCanvasGlass": "#f5f7fa",
    "glass": "rgba(251, 252, 254, 0.722)",
    "glassThick": "rgba(251, 253, 253, 0.82)",
    "glassLiquid": "rgba(250, 252, 253, 0.659)",
    "glassClear": "rgba(251, 251, 251, 0.251)",
    "glassRim": "rgba(255, 255, 255, 0.8)",
    "glassDim": "rgba(0, 0, 0, 0.451)",
    "scrim": "rgba(0, 0, 0, 0.502)",
    "scrimLight": "rgba(0, 0, 0, 0.2)",
    "scrimStrong": "rgba(0, 0, 0, 0.702)",
    "shadowTintLow": "rgba(0, 0, 0, 0.149)",
    "shadowTint": "rgba(0, 0, 0, 0.302)",
    "shadowTintStrong": "rgba(0, 0, 0, 0.502)",
    "highlightTint": "rgba(255, 255, 255, 0.149)",
    "highlightTintStrong": "rgba(253, 255, 255, 0.502)",
    "text": "#13161d",
    "textMuted": "#4e535d",
    "textSubtle": "#4e535d",
    "textDisabled": "#747a87",
    "textPlaceholder": "#4e535d",
    "textLink": "#244ab4",
    "textLinkHover": "#153594",
    "textLinkVisited": "#041566",
    "textInverse": "#fbfcfd",
    "textSelection": "#13161d",
    "onSolid": "#ffffff",
    "icon": "#13161d",
    "iconMuted": "#4e535d",
    "iconSubtle": "#4e535d",
    "iconDisabled": "#747a87",
    "iconInverse": "#fbfcfd",
    "iconOnPrimary": "#ffffff",
    "iconOnSuccess": "#ffffff",
    "iconOnWarning": "#000000",
    "iconOnDanger": "#ffffff",
    "iconOnInfo": "#ffffff",
    "iconOnAccent": "#ffffff",
    "iconPrimary": "#244ab4",
    "iconSuccess": "#00642a",
    "iconWarning": "#855b00",
    "iconDanger": "#ce2930",
    "iconInfo": "#00819a",
    "iconAccent": "#cb4b00",
    "border": "#bcc1ca",
    "borderMuted": "#cdd1d9",
    "borderSubtle": "#cdd1d9",
    "borderStrong": "#a4a9b4",
    "borderDisabled": "#d9dce3",
    "borderInteractive": "#747a87",
    "borderInput": "#bcc1ca",
    "borderInputHover": "#a4a9b4",
    "borderInputFocus": "#3665e4",
    "borderFocus": "#3665e4",
    "divider": "rgba(7, 20, 54, 0.149)",
    "borderPrimary": "#85b1ff",
    "borderPrimaryStrong": "#3665e4",
    "borderSuccess": "#6ccc91",
    "borderSuccessStrong": "#00883d",
    "borderWarning": "#e2b13d",
    "borderWarningStrong": "#855b00",
    "borderDanger": "#ff8880",
    "borderDangerStrong": "#ce2930",
    "borderInfo": "#4fc2d4",
    "borderInfoStrong": "#00819a",
    "borderAccent": "#ff9767",
    "borderAccentStrong": "#cb4b00",
    "ring": "#3665e4",
    "ringOffset": "#fbfcfd",
    "ringError": "#ce2930",
    "ringSuccess": "#00883d",
    "ringWarning": "#855b00",
    "skeleton": "#eceef3",
    "skeletonShimmer": "#e3e6ec",
    "hover": "rgba(0, 17, 51, 0.059)",
    "active": "rgba(0, 22, 55, 0.09)",
    "pressed": "rgba(8, 16, 58, 0.122)",
    "disabledOverlay": "rgba(0, 17, 51, 0.059)",
    "selectionBg": "rgba(58, 99, 230, 0.122)",
    "selectionText": "#13161d",
    "onPrimary": "#ffffff",
    "onSuccess": "#ffffff",
    "onWarning": "#000000",
    "onDanger": "#ffffff",
    "onInfo": "#ffffff",
    "onAccent": "#ffffff",
    "primaryBgSubtle": "#f2f5fc",
    "primaryBg": "#e5ebf9",
    "primaryBgHover": "#d3e0fb",
    "primaryBgActive": "#bed4ff",
    "primarySolid": "#3665e4",
    "primarySolidHover": "#2a56d0",
    "primarySolidActive": "#244ab4",
    "primaryText": "#244ab4",
    "primaryTextMuted": "#244ab4",
    "successBgSubtle": "#eff8f2",
    "successBg": "#e2f1e6",
    "successBgHover": "#cdead6",
    "successBgActive": "#b5e3c3",
    "successSolid": "#00883d",
    "successSolidHover": "#007c35",
    "successSolidActive": "#00642a",
    "successText": "#00642a",
    "successTextMuted": "#00642a",
    "warningBgSubtle": "#faf6ee",
    "warningBg": "#f6eedc",
    "warningBgHover": "#f2e3c3",
    "warningBgActive": "#f0d6a0",
    "warningSolid": "#cd9400",
    "warningSolidHover": "#ba8500",
    "warningSolidActive": "#a77700",
    "warningText": "#402900",
    "warningTextMuted": "#402900",
    "dangerBgSubtle": "#fdf2f1",
    "dangerBg": "#fde7e4",
    "dangerBgHover": "#fed6d2",
    "dangerBgActive": "#ffc2bc",
    "dangerSolid": "#ce2930",
    "dangerSolidHover": "#b91121",
    "dangerSolidActive": "#9e151e",
    "dangerText": "#9e151e",
    "dangerTextMuted": "#9e151e",
    "infoBgSubtle": "#ecf8fa",
    "infoBg": "#dbf2f6",
    "infoBgHover": "#c4e9f0",
    "infoBgActive": "#a6e0ea",
    "infoSolid": "#00819a",
    "infoSolidHover": "#00768d",
    "infoSolidActive": "#005f72",
    "infoText": "#005f72",
    "infoTextMuted": "#005f72",
    "accentBgSubtle": "#fef2ed",
    "accentBg": "#ffe7dd",
    "accentBgHover": "#ffd8c5",
    "accentBgActive": "#ffc6a9",
    "accentSolid": "#cb4b00",
    "accentSolidHover": "#b93b00",
    "accentSolidActive": "#993a00",
    "accentText": "#993a00",
    "accentTextMuted": "#993a00",
    "warningSolidActiveTone": "#a77700",
    "primarySolidHoverTone": "#2a56d0",
    "primarySolidActiveTone": "#244ab4",
    "successSolidHoverTone": "#007c35",
    "successSolidActiveTone": "#00642a",
    "dangerSolidHoverTone": "#b91121",
    "dangerSolidActiveTone": "#9e151e",
    "infoSolidHoverTone": "#00768d",
    "infoSolidActiveTone": "#005f72",
    "accentSolidHoverTone": "#b93b00",
    "accentSolidActiveTone": "#993a00",
    "chart1": "#3665e4",
    "chart2": "#00883d",
    "chart3": "#cb4b00",
    "chart5": "#00819a",
    "chart6": "#ce2930",
    "chart4": "#8752cf",
    "chart7": "#179a8e",
    "chart8": "#d6b529",
    "chart1Muted": "rgba(53, 99, 229, 0.302)",
    "chart2Muted": "rgba(0, 136, 60, 0.302)",
    "chart3Muted": "rgba(202, 76, 0, 0.302)",
    "chart4Muted": "rgba(136, 83, 209, 0.302)",
    "chart5Muted": "rgba(0, 129, 152, 0.302)",
    "chart6Muted": "rgba(205, 40, 46, 0.302)",
    "chart7Muted": "rgba(23, 156, 142, 0.302)",
    "chart8Muted": "rgba(215, 182, 40, 0.302)",
    "chart1Strong": "#2950b8",
    "chart2Strong": "#006c2f",
    "chart3Strong": "#a33b00",
    "chart4Strong": "#6c41a6",
    "chart5Strong": "#00667b",
    "chart6Strong": "#a61f24",
    "chart7Strong": "#107b72",
    "chart8Strong": "#ac911f",
    "primary": "#3665e4",
    "secondary": "#666c78",
    "success": "#00883d",
    "warning": "#cd9400",
    "danger": "#ce2930",
    "info": "#00819a",
    "accent": "#cb4b00",
    "neutralSolid": "#666c78",
    "neutralSolidHover": "#4e535d",
    "neutralBg": "#eceef3",
    "neutralText": "#4e535d",
    "primaryEmphasis": "#3665e4",
    "successEmphasis": "#00883d",
    "warningEmphasis": "#cd9400",
    "dangerEmphasis": "#ce2930",
    "infoEmphasis": "#00819a",
    "accentEmphasis": "#cb4b00",
    "primaryOnEmphasis": "#ffffff",
    "successOnEmphasis": "#ffffff",
    "warningOnEmphasis": "#000000",
    "dangerOnEmphasis": "#ffffff",
    "infoOnEmphasis": "#ffffff",
    "accentOnEmphasis": "#ffffff",
    "bgEmphasis": "#13161d",
    "onEmphasis": "#fbfcfd",
    "primaryMuted": "#e5ebf9",
    "successMuted": "#e2f1e6",
    "warningMuted": "#f6eedc",
    "dangerMuted": "#fde7e4",
    "infoMuted": "#dbf2f6",
    "accentMuted": "#ffe7dd",
    "primarySubtle": "#e5ebf9",
    "successSubtle": "#e2f1e6",
    "warningSubtle": "#f6eedc",
    "dangerSubtle": "#fde7e4",
    "infoSubtle": "#dbf2f6",
    "accentSubtle": "#ffe7dd",
    "primaryMutedText": "#244ab4",
    "successMutedText": "#00642a",
    "warningMutedText": "#402900",
    "dangerMutedText": "#9e151e",
    "infoMutedText": "#005f72",
    "accentMutedText": "#993a00",
    "primaryBorder": "#85b1ff",
    "primaryContrast": "#ffffff",
    "borderDefault": "#bcc1ca",
    "overlay": "rgba(0, 0, 0, 0.502)",
    "overlayLight": "rgba(0, 0, 0, 0.2)",
    "overlayStrong": "rgba(0, 0, 0, 0.702)",
    "sky11": "#005b95",
    "emerald11": "#006740",
    "violet11": "#6137ab"
  },
  "dark": {
    "white": "#ffffff",
    "black": "#000000",
    "bg": "#0f1115",
    "bgSubtle": "#16181d",
    "bgMuted": "#1e2025",
    "bgDisabled": "#1e2025",
    "bgInverse": "#e9ebef",
    "surfaceContainerLow": "#16181d",
    "surfaceContainer": "#1e2025",
    "surfaceContainerHigh": "#25282d",
    "surfaceField": "rgba(255, 255, 255, 0.071)",
    "primaryContainer": "#132451",
    "onPrimaryContainer": "#c7e1ff",
    "onSurfaceVariant": "#b4b7bf",
    "surface": "#0f1115",
    "surfaceSunken": "#07080a",
    "surfaceRaised": "#16181d",
    "surfaceOverlay": "#16181d",
    "surfaceHover": "rgba(255, 255, 255, 0.071)",
    "surfaceActive": "rgba(255, 255, 255, 0.11)",
    "surfaceSelected": "#121f3d",
    "surfaceInverse": "#e9ebef",
    "modeNavTonal": "#16181d",
    "modeOverlaySolid": "#25282d",
    "modeOverlayBordered": "#16181d",
    "modeCanvasElevated": "#0f1115",
    "modeSurfaceElevated": "#1e2025",
    "modeFieldElevated": "#16181d",
    "modeElevatedHighlight": "rgba(255, 255, 255, 0.059)",
    "modeElevatedOutline": "transparent",
    "modeCanvasGlass": "#0f1115",
    "glass": "rgba(22, 24, 29, 0.722)",
    "glassThick": "rgba(22, 24, 29, 0.82)",
    "glassLiquid": "rgba(21, 24, 29, 0.659)",
    "glassClear": "rgba(24, 24, 28, 0.251)",
    "glassRim": "rgba(245, 255, 255, 0.102)",
    "glassDim": "rgba(0, 0, 0, 0.451)",
    "scrim": "rgba(0, 0, 0, 0.502)",
    "scrimLight": "rgba(0, 0, 0, 0.2)",
    "scrimStrong": "rgba(0, 0, 0, 0.702)",
    "shadowTintLow": "rgba(0, 0, 0, 0.149)",
    "shadowTint": "rgba(0, 0, 0, 0.302)",
    "shadowTintStrong": "rgba(0, 0, 0, 0.502)",
    "highlightTint": "rgba(255, 255, 255, 0.149)",
    "highlightTintStrong": "rgba(253, 255, 255, 0.502)",
    "text": "#e9ebef",
    "textMuted": "#b4b7bf",
    "textSubtle": "#b4b7bf",
    "textDisabled": "#676c75",
    "textPlaceholder": "#b4b7bf",
    "textLink": "#7caeff",
    "textLinkHover": "#9ac3ff",
    "textLinkVisited": "#c7e1ff",
    "textInverse": "#0f1115",
    "textSelection": "#e9ebef",
    "onSolid": "#ffffff",
    "icon": "#e9ebef",
    "iconMuted": "#b4b7bf",
    "iconSubtle": "#b4b7bf",
    "iconDisabled": "#676c75",
    "iconInverse": "#0f1115",
    "iconOnPrimary": "#ffffff",
    "iconOnSuccess": "#ffffff",
    "iconOnWarning": "#000000",
    "iconOnDanger": "#ffffff",
    "iconOnInfo": "#ffffff",
    "iconOnAccent": "#ffffff",
    "iconPrimary": "#7caeff",
    "iconSuccess": "#50cb85",
    "iconWarning": "#ecbb48",
    "iconDanger": "#d93539",
    "iconInfo": "#00819a",
    "iconAccent": "#cb4b00",
    "border": "#43464e",
    "borderMuted": "#363940",
    "borderSubtle": "#363940",
    "borderStrong": "#545861",
    "borderDisabled": "#2c2f35",
    "borderInteractive": "#676c75",
    "borderInput": "#43464e",
    "borderInputHover": "#545861",
    "borderInputFocus": "#3d6ded",
    "borderFocus": "#3d6ded",
    "divider": "rgba(255, 255, 255, 0.169)",
    "borderPrimary": "#2043a3",
    "borderPrimaryStrong": "#3d6ded",
    "borderSuccess": "#005c26",
    "borderSuccessStrong": "#00883d",
    "borderWarning": "#6e4300",
    "borderWarningStrong": "#ca9500",
    "borderDanger": "#8f151c",
    "borderDangerStrong": "#d93539",
    "borderInfo": "#00596c",
    "borderInfoStrong": "#00819a",
    "borderAccent": "#8a2400",
    "borderAccentStrong": "#cb4b00",
    "ring": "#578bff",
    "ringOffset": "#0f1115",
    "ringError": "#d93539",
    "ringSuccess": "#00883d",
    "ringWarning": "#ca9500",
    "skeleton": "#1e2025",
    "skeletonShimmer": "#25282d",
    "hover": "rgba(255, 255, 255, 0.071)",
    "active": "rgba(255, 255, 255, 0.11)",
    "pressed": "rgba(255, 255, 255, 0.129)",
    "disabledOverlay": "rgba(255, 255, 255, 0.071)",
    "selectionBg": "rgba(62, 112, 236, 0.161)",
    "selectionText": "#e9ebef",
    "onPrimary": "#ffffff",
    "onSuccess": "#ffffff",
    "onWarning": "#000000",
    "onDanger": "#ffffff",
    "onInfo": "#ffffff",
    "onAccent": "#ffffff",
    "primaryBgSubtle": "#11192a",
    "primaryBg": "#121f3d",
    "primaryBgHover": "#132451",
    "primaryBgActive": "#142b67",
    "primarySolid": "#3d6ded",
    "primarySolidHover": "#3561d4",
    "primarySolidActive": "#2e55bc",
    "primaryText": "#7caeff",
    "primaryTextMuted": "#7caeff",
    "successBgSubtle": "#0b1b11",
    "successBg": "#062513",
    "successBgHover": "#002f15",
    "successBgActive": "#003a18",
    "successSolid": "#00883d",
    "successSolidHover": "#007935",
    "successSolidActive": "#006a2e",
    "successText": "#50cb85",
    "successTextMuted": "#50cb85",
    "warningBgSubtle": "#1e1604",
    "warningBg": "#2b1c00",
    "warningBgHover": "#382300",
    "warningBgActive": "#472b00",
    "warningSolid": "#ca9500",
    "warningSolidHover": "#d7a310",
    "warningSolidActive": "#ecbb48",
    "warningText": "#ecbb48",
    "warningTextMuted": "#ecbb48",
    "dangerBgSubtle": "#281311",
    "dangerBg": "#361413",
    "dangerBgHover": "#471312",
    "dangerBgActive": "#5a1112",
    "dangerSolid": "#d93539",
    "dangerSolidHover": "#c22f32",
    "dangerSolidActive": "#ac282b",
    "dangerText": "#ff9088",
    "dangerTextMuted": "#ff9088",
    "infoBgSubtle": "#091b1f",
    "infoBg": "#00252b",
    "infoBgHover": "#002e36",
    "infoBgActive": "#003945",
    "infoSolid": "#00819a",
    "infoSolidHover": "#007389",
    "infoSolidActive": "#006579",
    "infoText": "#35c5db",
    "infoTextMuted": "#35c5db",
    "accentBgSubtle": "#27140b",
    "accentBg": "#371505",
    "accentBgHover": "#471500",
    "accentBgActive": "#5b1600",
    "accentSolid": "#cb4b00",
    "accentSolidHover": "#b64200",
    "accentSolidActive": "#a13a00",
    "accentText": "#ff9962",
    "accentTextMuted": "#ff9962",
    "warningSolidActiveTone": "#ecbb48",
    "primarySolidHoverTone": "#3561d4",
    "primarySolidActiveTone": "#2e55bc",
    "successSolidHoverTone": "#007935",
    "successSolidActiveTone": "#006a2e",
    "dangerSolidHoverTone": "#c22f32",
    "dangerSolidActiveTone": "#ac282b",
    "infoSolidHoverTone": "#007389",
    "infoSolidActiveTone": "#006579",
    "accentSolidHoverTone": "#b64200",
    "accentSolidActiveTone": "#a13a00",
    "chart1": "#3d6ded",
    "chart2": "#00883d",
    "chart3": "#cb4b00",
    "chart5": "#00819a",
    "chart6": "#d93539",
    "chart4": "#9e6de7",
    "chart7": "#43afa3",
    "chart8": "#e3c23b",
    "chart1Muted": "rgba(60, 109, 238, 0.302)",
    "chart2Muted": "rgba(0, 136, 60, 0.302)",
    "chart3Muted": "rgba(202, 76, 0, 0.302)",
    "chart4Muted": "rgba(159, 109, 232, 0.302)",
    "chart5Muted": "rgba(0, 129, 152, 0.302)",
    "chart6Muted": "rgba(219, 53, 56, 0.302)",
    "chart7Muted": "rgba(66, 176, 162, 0.302)",
    "chart8Muted": "rgba(229, 195, 60, 0.302)",
    "chart1Strong": "#5885f2",
    "chart2Strong": "#149a5a",
    "chart3Strong": "#d66932",
    "chart4Strong": "#ac84ed",
    "chart5Strong": "#0094a9",
    "chart6Strong": "#e35c57",
    "chart7Strong": "#66bbb1",
    "chart8Strong": "#e7cc64",
    "primary": "#3d6ded",
    "secondary": "#777c86",
    "success": "#00883d",
    "warning": "#ca9500",
    "danger": "#d93539",
    "info": "#00819a",
    "accent": "#cb4b00",
    "neutralSolid": "#777c86",
    "neutralSolidHover": "#b4b7bf",
    "neutralBg": "#1e2025",
    "neutralText": "#b4b7bf",
    "primaryEmphasis": "#3d6ded",
    "successEmphasis": "#00883d",
    "warningEmphasis": "#ca9500",
    "dangerEmphasis": "#d93539",
    "infoEmphasis": "#00819a",
    "accentEmphasis": "#cb4b00",
    "primaryOnEmphasis": "#ffffff",
    "successOnEmphasis": "#ffffff",
    "warningOnEmphasis": "#000000",
    "dangerOnEmphasis": "#ffffff",
    "infoOnEmphasis": "#ffffff",
    "accentOnEmphasis": "#ffffff",
    "bgEmphasis": "#e9ebef",
    "onEmphasis": "#0f1115",
    "primaryMuted": "#121f3d",
    "successMuted": "#062513",
    "warningMuted": "#2b1c00",
    "dangerMuted": "#361413",
    "infoMuted": "#00252b",
    "accentMuted": "#371505",
    "primarySubtle": "#121f3d",
    "successSubtle": "#062513",
    "warningSubtle": "#2b1c00",
    "dangerSubtle": "#361413",
    "infoSubtle": "#00252b",
    "accentSubtle": "#371505",
    "primaryMutedText": "#7caeff",
    "successMutedText": "#50cb85",
    "warningMutedText": "#ecbb48",
    "dangerMutedText": "#ff9088",
    "infoMutedText": "#35c5db",
    "accentMutedText": "#ff9962",
    "primaryBorder": "#2043a3",
    "primaryContrast": "#ffffff",
    "borderDefault": "#43464e",
    "overlay": "rgba(0, 0, 0, 0.502)",
    "overlayLight": "rgba(0, 0, 0, 0.2)",
    "overlayStrong": "rgba(0, 0, 0, 0.702)",
    "sky11": "#61befc",
    "emerald11": "#42ce9c",
    "violet11": "#bda1ff"
  },
  "dark-oled": {
    "white": "#ffffff",
    "black": "#000000",
    "bg": "#000000",
    "bgSubtle": "#090b0f",
    "bgMuted": "#14161b",
    "bgDisabled": "#14161b",
    "bgInverse": "#eceef3",
    "surfaceContainerLow": "#090b0f",
    "surfaceContainer": "#14161b",
    "surfaceContainerHigh": "#1e2026",
    "surfaceField": "rgba(255, 255, 255, 0.071)",
    "primaryContainer": "#132451",
    "onPrimaryContainer": "#c7e1ff",
    "onSurfaceVariant": "#b4b7bf",
    "surface": "#000000",
    "surfaceSunken": "#000000",
    "surfaceRaised": "#090b0f",
    "surfaceOverlay": "#090b0f",
    "surfaceHover": "rgba(255, 255, 255, 0.071)",
    "surfaceActive": "rgba(255, 255, 255, 0.11)",
    "surfaceSelected": "#121f3d",
    "surfaceInverse": "#eceef3",
    "modeNavTonal": "#090b0f",
    "modeOverlaySolid": "#1e2026",
    "modeOverlayBordered": "#090b0f",
    "modeCanvasElevated": "#000000",
    "modeSurfaceElevated": "#14161b",
    "modeFieldElevated": "#090b0f",
    "modeElevatedHighlight": "rgba(255, 255, 255, 0.059)",
    "modeElevatedOutline": "rgba(245, 255, 255, 0.102)",
    "modeCanvasGlass": "#000000",
    "glass": "rgba(8, 11, 15, 0.722)",
    "glassThick": "rgba(9, 11, 15, 0.82)",
    "glassLiquid": "rgba(9, 11, 15, 0.659)",
    "glassClear": "rgba(8, 12, 16, 0.251)",
    "glassRim": "rgba(245, 255, 255, 0.102)",
    "glassDim": "rgba(0, 0, 0, 0.451)",
    "scrim": "rgba(0, 0, 0, 0.502)",
    "scrimLight": "rgba(0, 0, 0, 0.2)",
    "scrimStrong": "rgba(0, 0, 0, 0.702)",
    "shadowTintLow": "rgba(0, 0, 0, 0.149)",
    "shadowTint": "rgba(0, 0, 0, 0.302)",
    "shadowTintStrong": "rgba(0, 0, 0, 0.502)",
    "highlightTint": "rgba(255, 255, 255, 0.149)",
    "highlightTintStrong": "rgba(253, 255, 255, 0.502)",
    "text": "#eceef3",
    "textMuted": "#b4b7bf",
    "textSubtle": "#b4b7bf",
    "textDisabled": "#666a74",
    "textPlaceholder": "#b4b7bf",
    "textLink": "#7caeff",
    "textLinkHover": "#9ac3ff",
    "textLinkVisited": "#c7e1ff",
    "textInverse": "#000000",
    "textSelection": "#eceef3",
    "onSolid": "#ffffff",
    "icon": "#eceef3",
    "iconMuted": "#b4b7bf",
    "iconSubtle": "#b4b7bf",
    "iconDisabled": "#666a74",
    "iconInverse": "#000000",
    "iconOnPrimary": "#ffffff",
    "iconOnSuccess": "#ffffff",
    "iconOnWarning": "#000000",
    "iconOnDanger": "#ffffff",
    "iconOnInfo": "#ffffff",
    "iconOnAccent": "#ffffff",
    "iconPrimary": "#7caeff",
    "iconSuccess": "#50cb85",
    "iconWarning": "#ecbb48",
    "iconDanger": "#d93539",
    "iconInfo": "#00819a",
    "iconAccent": "#cb4b00",
    "border": "#40444b",
    "borderMuted": "#32353c",
    "borderSubtle": "#32353c",
    "borderStrong": "#52575f",
    "borderDisabled": "#272a30",
    "borderInteractive": "#666a74",
    "borderInput": "#40444b",
    "borderInputHover": "#52575f",
    "borderInputFocus": "#3d6ded",
    "borderFocus": "#3d6ded",
    "divider": "rgba(255, 255, 255, 0.169)",
    "borderPrimary": "#2043a3",
    "borderPrimaryStrong": "#3d6ded",
    "borderSuccess": "#005c26",
    "borderSuccessStrong": "#00883d",
    "borderWarning": "#6e4300",
    "borderWarningStrong": "#ca9500",
    "borderDanger": "#8f151c",
    "borderDangerStrong": "#d93539",
    "borderInfo": "#00596c",
    "borderInfoStrong": "#00819a",
    "borderAccent": "#8a2400",
    "borderAccentStrong": "#cb4b00",
    "ring": "#578bff",
    "ringOffset": "#000000",
    "ringError": "#d93539",
    "ringSuccess": "#00883d",
    "ringWarning": "#ca9500",
    "skeleton": "#14161b",
    "skeletonShimmer": "#1e2026",
    "hover": "rgba(255, 255, 255, 0.071)",
    "active": "rgba(255, 255, 255, 0.11)",
    "pressed": "rgba(255, 255, 255, 0.129)",
    "disabledOverlay": "rgba(255, 255, 255, 0.071)",
    "selectionBg": "rgba(62, 112, 236, 0.161)",
    "selectionText": "#eceef3",
    "onPrimary": "#ffffff",
    "onSuccess": "#ffffff",
    "onWarning": "#000000",
    "onDanger": "#ffffff",
    "onInfo": "#ffffff",
    "onAccent": "#ffffff",
    "primaryBgSubtle": "#11192a",
    "primaryBg": "#121f3d",
    "primaryBgHover": "#132451",
    "primaryBgActive": "#142b67",
    "primarySolid": "#3d6ded",
    "primarySolidHover": "#3561d4",
    "primarySolidActive": "#2e55bc",
    "primaryText": "#7caeff",
    "primaryTextMuted": "#7caeff",
    "successBgSubtle": "#0b1b11",
    "successBg": "#062513",
    "successBgHover": "#002f15",
    "successBgActive": "#003a18",
    "successSolid": "#00883d",
    "successSolidHover": "#007935",
    "successSolidActive": "#006a2e",
    "successText": "#50cb85",
    "successTextMuted": "#50cb85",
    "warningBgSubtle": "#1e1604",
    "warningBg": "#2b1c00",
    "warningBgHover": "#382300",
    "warningBgActive": "#472b00",
    "warningSolid": "#ca9500",
    "warningSolidHover": "#d7a310",
    "warningSolidActive": "#ecbb48",
    "warningText": "#ecbb48",
    "warningTextMuted": "#ecbb48",
    "dangerBgSubtle": "#281311",
    "dangerBg": "#361413",
    "dangerBgHover": "#471312",
    "dangerBgActive": "#5a1112",
    "dangerSolid": "#d93539",
    "dangerSolidHover": "#c22f32",
    "dangerSolidActive": "#ac282b",
    "dangerText": "#ff9088",
    "dangerTextMuted": "#ff9088",
    "infoBgSubtle": "#091b1f",
    "infoBg": "#00252b",
    "infoBgHover": "#002e36",
    "infoBgActive": "#003945",
    "infoSolid": "#00819a",
    "infoSolidHover": "#007389",
    "infoSolidActive": "#006579",
    "infoText": "#35c5db",
    "infoTextMuted": "#35c5db",
    "accentBgSubtle": "#27140b",
    "accentBg": "#371505",
    "accentBgHover": "#471500",
    "accentBgActive": "#5b1600",
    "accentSolid": "#cb4b00",
    "accentSolidHover": "#b64200",
    "accentSolidActive": "#a13a00",
    "accentText": "#ff9962",
    "accentTextMuted": "#ff9962",
    "warningSolidActiveTone": "#ecbb48",
    "primarySolidHoverTone": "#3561d4",
    "primarySolidActiveTone": "#2e55bc",
    "successSolidHoverTone": "#007935",
    "successSolidActiveTone": "#006a2e",
    "dangerSolidHoverTone": "#c22f32",
    "dangerSolidActiveTone": "#ac282b",
    "infoSolidHoverTone": "#007389",
    "infoSolidActiveTone": "#006579",
    "accentSolidHoverTone": "#b64200",
    "accentSolidActiveTone": "#a13a00",
    "chart1": "#3d6ded",
    "chart2": "#00883d",
    "chart3": "#cb4b00",
    "chart5": "#00819a",
    "chart6": "#d93539",
    "chart4": "#9e6de7",
    "chart7": "#43afa3",
    "chart8": "#e3c23b",
    "chart1Muted": "rgba(60, 109, 238, 0.302)",
    "chart2Muted": "rgba(0, 136, 60, 0.302)",
    "chart3Muted": "rgba(202, 76, 0, 0.302)",
    "chart4Muted": "rgba(159, 109, 232, 0.302)",
    "chart5Muted": "rgba(0, 129, 152, 0.302)",
    "chart6Muted": "rgba(219, 53, 56, 0.302)",
    "chart7Muted": "rgba(66, 176, 162, 0.302)",
    "chart8Muted": "rgba(229, 195, 60, 0.302)",
    "chart1Strong": "#5885f2",
    "chart2Strong": "#149a5a",
    "chart3Strong": "#d66932",
    "chart4Strong": "#ac84ed",
    "chart5Strong": "#0094a9",
    "chart6Strong": "#e35c57",
    "chart7Strong": "#66bbb1",
    "chart8Strong": "#e7cc64",
    "primary": "#3d6ded",
    "secondary": "#777c86",
    "success": "#00883d",
    "warning": "#ca9500",
    "danger": "#d93539",
    "info": "#00819a",
    "accent": "#cb4b00",
    "neutralSolid": "#777c86",
    "neutralSolidHover": "#b4b7bf",
    "neutralBg": "#14161b",
    "neutralText": "#b4b7bf",
    "primaryEmphasis": "#3d6ded",
    "successEmphasis": "#00883d",
    "warningEmphasis": "#ca9500",
    "dangerEmphasis": "#d93539",
    "infoEmphasis": "#00819a",
    "accentEmphasis": "#cb4b00",
    "primaryOnEmphasis": "#ffffff",
    "successOnEmphasis": "#ffffff",
    "warningOnEmphasis": "#000000",
    "dangerOnEmphasis": "#ffffff",
    "infoOnEmphasis": "#ffffff",
    "accentOnEmphasis": "#ffffff",
    "bgEmphasis": "#eceef3",
    "onEmphasis": "#000000",
    "primaryMuted": "#121f3d",
    "successMuted": "#062513",
    "warningMuted": "#2b1c00",
    "dangerMuted": "#361413",
    "infoMuted": "#00252b",
    "accentMuted": "#371505",
    "primarySubtle": "#121f3d",
    "successSubtle": "#062513",
    "warningSubtle": "#2b1c00",
    "dangerSubtle": "#361413",
    "infoSubtle": "#00252b",
    "accentSubtle": "#371505",
    "primaryMutedText": "#7caeff",
    "successMutedText": "#50cb85",
    "warningMutedText": "#ecbb48",
    "dangerMutedText": "#ff9088",
    "infoMutedText": "#35c5db",
    "accentMutedText": "#ff9962",
    "primaryBorder": "#2043a3",
    "primaryContrast": "#ffffff",
    "borderDefault": "#40444b",
    "overlay": "rgba(0, 0, 0, 0.502)",
    "overlayLight": "rgba(0, 0, 0, 0.2)",
    "overlayStrong": "rgba(0, 0, 0, 0.702)",
    "sky11": "#61befc",
    "emerald11": "#42ce9c",
    "violet11": "#bda1ff"
  }
} as const;

export const palettes = {
  "light": {
    "neutral": {
      1: "#fbfcfd",
      2: "#f5f7fa",
      3: "#eceef3",
      4: "#e3e6ec",
      5: "#d9dce3",
      6: "#cdd1d9",
      7: "#bcc1ca",
      8: "#a4a9b4",
      9: "#747a87",
      10: "#666c78",
      11: "#4e535d",
      12: "#13161d",
      "a1": "rgba(0, 0, 85, 0.012)",
      "a2": "rgba(0, 0, 42, 0.024)",
      "a3": "rgba(0, 17, 51, 0.059)",
      "a4": "rgba(0, 22, 55, 0.09)",
      "a5": "rgba(8, 16, 58, 0.122)",
      "a6": "rgba(7, 20, 54, 0.149)",
      "a7": "rgba(5, 16, 57, 0.192)",
      "a8": "rgba(4, 19, 56, 0.267)",
      "a9": "rgba(0, 0, 0, 0.447)",
      "a10": "rgba(0, 0, 0, 0.486)",
      "a11": "rgba(0, 0, 0, 0.608)",
      "a12": "rgba(0, 0, 0, 0.875)"
    },
    "primary": {
      1: "#f8fafe",
      2: "#f2f5fc",
      3: "#e5ebf9",
      4: "#d3e0fb",
      5: "#bed4ff",
      6: "#a3c5ff",
      7: "#85b1ff",
      8: "#6397ff",
      9: "#3665e4",
      10: "#2a56d0",
      11: "#244ab4",
      12: "#041566",
      "a1": "rgba(51, 102, 204, 0.02)",
      "a2": "rgba(51, 102, 230, 0.039)",
      "a3": "rgba(51, 102, 229, 0.078)",
      "a4": "rgba(58, 99, 230, 0.122)",
      "a5": "rgba(56, 100, 230, 0.161)",
      "a6": "rgba(55, 100, 230, 0.2)",
      "a7": "rgba(54, 100, 228, 0.259)",
      "a8": "rgba(54, 100, 229, 0.349)",
      "a9": "rgba(55, 100, 228, 0.549)",
      "a10": "rgba(53, 102, 228, 0.62)",
      "a11": "rgba(53, 101, 228, 0.729)",
      "a12": "rgba(54, 101, 228, 0.91)"
    },
    "success": {
      1: "#f8fbf9",
      2: "#eff8f2",
      3: "#e2f1e6",
      4: "#cdead6",
      5: "#b5e3c3",
      6: "#93d8ab",
      7: "#6ccc91",
      8: "#34ba72",
      9: "#00883d",
      10: "#007c35",
      11: "#00642a",
      12: "#002908",
      "a1": "rgba(0, 153, 51, 0.02)",
      "a2": "rgba(0, 128, 51, 0.039)",
      "a3": "rgba(0, 140, 64, 0.078)",
      "a4": "rgba(0, 132, 58, 0.122)",
      "a5": "rgba(0, 137, 62, 0.161)",
      "a6": "rgba(0, 135, 60, 0.2)",
      "a7": "rgba(0, 135, 62, 0.259)",
      "a8": "rgba(0, 138, 60, 0.349)",
      "a9": "rgba(0, 137, 60, 0.549)",
      "a10": "rgba(0, 136, 61, 0.62)",
      "a11": "rgba(0, 136, 60, 0.729)",
      "a12": "rgba(0, 136, 60, 0.91)"
    },
    "warning": {
      1: "#fcfaf6",
      2: "#faf6ee",
      3: "#f6eedc",
      4: "#f2e3c3",
      5: "#f0d6a0",
      6: "#eac472",
      7: "#e2b13d",
      8: "#d49c00",
      9: "#cd9400",
      10: "#ba8500",
      11: "#855b00",
      12: "#402900",
      "a1": "rgba(191, 128, 0, 0.031)",
      "a2": "rgba(204, 153, 0, 0.059)",
      "a3": "rgba(209, 146, 0, 0.11)",
      "a4": "rgba(205, 149, 0, 0.161)",
      "a5": "rgba(205, 146, 0, 0.22)",
      "a6": "rgba(205, 147, 0, 0.278)",
      "a7": "rgba(205, 147, 0, 0.361)",
      "a8": "rgba(204, 147, 0, 0.471)",
      "a9": "rgba(204, 147, 0, 0.702)",
      "a10": "rgba(206, 148, 0, 0.769)",
      "a11": "rgba(205, 148, 0, 0.859)",
      "a12": "rgba(205, 148, 0, 0.949)"
    },
    "danger": {
      1: "#fdf9f8",
      2: "#fdf2f1",
      3: "#fde7e4",
      4: "#fed6d2",
      5: "#ffc2bc",
      6: "#ffa8a0",
      7: "#ff8880",
      8: "#f76560",
      9: "#ce2930",
      10: "#b91121",
      11: "#9e151e",
      12: "#4c0004",
      "a1": "rgba(204, 51, 51, 0.02)",
      "a2": "rgba(204, 51, 51, 0.039)",
      "a3": "rgba(204, 38, 51, 0.078)",
      "a4": "rgba(206, 41, 49, 0.122)",
      "a5": "rgba(205, 44, 50, 0.161)",
      "a6": "rgba(205, 40, 50, 0.2)",
      "a7": "rgba(205, 43, 46, 0.259)",
      "a8": "rgba(206, 40, 49, 0.349)",
      "a9": "rgba(206, 42, 47, 0.549)",
      "a10": "rgba(207, 40, 48, 0.62)",
      "a11": "rgba(206, 41, 48, 0.729)",
      "a12": "rgba(206, 41, 48, 0.91)"
    },
    "info": {
      1: "#f6fbfc",
      2: "#ecf8fa",
      3: "#dbf2f6",
      4: "#c4e9f0",
      5: "#a6e0ea",
      6: "#7ed4e3",
      7: "#4fc2d4",
      8: "#00aec4",
      9: "#00819a",
      10: "#00768d",
      11: "#005f72",
      12: "#002a35",
      "a1": "rgba(0, 153, 153, 0.02)",
      "a2": "rgba(0, 128, 153, 0.039)",
      "a3": "rgba(0, 127, 153, 0.078)",
      "a4": "rgba(0, 123, 148, 0.122)",
      "a5": "rgba(0, 131, 155, 0.161)",
      "a6": "rgba(0, 130, 155, 0.2)",
      "a7": "rgba(0, 128, 155, 0.259)",
      "a8": "rgba(0, 129, 155, 0.349)",
      "a9": "rgba(0, 129, 153, 0.549)",
      "a10": "rgba(0, 129, 153, 0.62)",
      "a11": "rgba(0, 129, 154, 0.729)",
      "a12": "rgba(0, 129, 154, 0.91)"
    },
    "accent": {
      1: "#fdf9f7",
      2: "#fef2ed",
      3: "#ffe7dd",
      4: "#ffd8c5",
      5: "#ffc6a9",
      6: "#ffaf88",
      7: "#ff9767",
      8: "#f47f46",
      9: "#cb4b00",
      10: "#b93b00",
      11: "#993a00",
      12: "#491300",
      "a1": "rgba(191, 64, 0, 0.031)",
      "a2": "rgba(204, 85, 0, 0.059)",
      "a3": "rgba(200, 73, 0, 0.11)",
      "a4": "rgba(205, 75, 0, 0.161)",
      "a5": "rgba(205, 77, 0, 0.22)",
      "a6": "rgba(205, 75, 0, 0.278)",
      "a7": "rgba(202, 75, 0, 0.361)",
      "a8": "rgba(204, 74, 0, 0.471)",
      "a9": "rgba(202, 76, 0, 0.702)",
      "a10": "rgba(204, 75, 0, 0.769)",
      "a11": "rgba(204, 76, 0, 0.859)",
      "a12": "rgba(203, 75, 0, 0.949)"
    },
    "black": {
      "a1": "rgba(0, 0, 0, 0.051)",
      "a2": "rgba(0, 0, 0, 0.102)",
      "a3": "rgba(0, 0, 0, 0.149)",
      "a4": "rgba(0, 0, 0, 0.2)",
      "a5": "rgba(0, 0, 0, 0.302)",
      "a6": "rgba(0, 0, 0, 0.4)",
      "a7": "rgba(0, 0, 0, 0.502)",
      "a8": "rgba(0, 0, 0, 0.6)",
      "a9": "rgba(0, 0, 0, 0.702)",
      "a10": "rgba(0, 0, 0, 0.8)",
      "a11": "rgba(0, 0, 0, 0.902)",
      "a12": "rgba(0, 0, 0, 0.949)"
    },
    "white": {
      "a1": "rgba(255, 255, 255, 0.051)",
      "a2": "rgba(245, 255, 255, 0.102)",
      "a3": "rgba(255, 255, 255, 0.149)",
      "a4": "rgba(255, 255, 255, 0.2)",
      "a5": "rgba(252, 255, 255, 0.302)",
      "a6": "rgba(255, 255, 255, 0.4)",
      "a7": "rgba(253, 255, 255, 0.502)",
      "a8": "rgba(255, 255, 255, 0.6)",
      "a9": "rgba(254, 255, 255, 0.702)",
      "a10": "rgba(255, 255, 255, 0.8)",
      "a11": "rgba(254, 255, 255, 0.902)",
      "a12": "rgba(255, 255, 255, 0.949)"
    }
  },
  "dark": {
    "neutral": {
      1: "#0f1115",
      2: "#16181d",
      3: "#1e2025",
      4: "#25282d",
      5: "#2c2f35",
      6: "#363940",
      7: "#43464e",
      8: "#545861",
      9: "#676c75",
      10: "#777c86",
      11: "#b4b7bf",
      12: "#e9ebef",
      "a1": "transparent",
      "a2": "rgba(255, 255, 255, 0.035)",
      "a3": "rgba(255, 255, 255, 0.071)",
      "a4": "rgba(255, 255, 255, 0.11)",
      "a5": "rgba(255, 255, 255, 0.129)",
      "a6": "rgba(255, 255, 255, 0.169)",
      "a7": "rgba(255, 255, 255, 0.231)",
      "a8": "rgba(255, 255, 255, 0.329)",
      "a9": "rgba(255, 255, 255, 0.388)",
      "a10": "rgba(255, 255, 255, 0.522)",
      "a11": "rgba(255, 255, 255, 0.69)",
      "a12": "rgba(255, 255, 255, 0.929)"
    },
    "primary": {
      1: "#0f141d",
      2: "#11192a",
      3: "#121f3d",
      4: "#132451",
      5: "#142b67",
      6: "#183481",
      7: "#2043a3",
      8: "#2f58c8",
      9: "#3d6ded",
      10: "#578bff",
      11: "#7caeff",
      12: "#c7e1ff",
      "a1": "rgba(64, 96, 223, 0.031)",
      "a2": "rgba(68, 102, 238, 0.059)",
      "a3": "rgba(64, 109, 237, 0.11)",
      "a4": "rgba(62, 112, 236, 0.161)",
      "a5": "rgba(59, 109, 237, 0.22)",
      "a6": "rgba(61, 108, 237, 0.278)",
      "a7": "rgba(61, 108, 238, 0.361)",
      "a8": "rgba(62, 108, 238, 0.471)",
      "a9": "rgba(61, 110, 236, 0.702)",
      "a10": "rgba(61, 109, 237, 0.769)",
      "a11": "rgba(61, 109, 238, 0.859)",
      "a12": "rgba(61, 109, 237, 0.949)"
    },
    "success": {
      1: "#0b140e",
      2: "#0b1b11",
      3: "#062513",
      4: "#002f15",
      5: "#003a18",
      6: "#00491d",
      7: "#005c26",
      8: "#007734",
      9: "#00883d",
      10: "#00ae63",
      11: "#50cb85",
      12: "#b6f0c9",
      "a1": "rgba(0, 128, 64, 0.031)",
      "a2": "rgba(0, 136, 68, 0.059)",
      "a3": "rgba(0, 137, 64, 0.11)",
      "a4": "rgba(0, 137, 62, 0.161)",
      "a5": "rgba(0, 137, 59, 0.22)",
      "a6": "rgba(0, 136, 61, 0.278)",
      "a7": "rgba(0, 136, 61, 0.361)",
      "a8": "rgba(0, 136, 62, 0.471)",
      "a9": "rgba(0, 135, 61, 0.702)",
      "a10": "rgba(0, 137, 61, 0.769)",
      "a11": "rgba(0, 136, 61, 0.859)",
      "a12": "rgba(0, 136, 61, 0.949)"
    },
    "warning": {
      1: "#161107",
      2: "#1e1604",
      3: "#2b1c00",
      4: "#382300",
      5: "#472b00",
      6: "#583500",
      7: "#6e4300",
      8: "#885700",
      9: "#ca9500",
      10: "#d7a310",
      11: "#ecbb48",
      12: "#ffe3a5",
      "a1": "rgba(204, 153, 0, 0.039)",
      "a2": "rgba(204, 153, 0, 0.078)",
      "a3": "rgba(198, 149, 0, 0.141)",
      "a4": "rgba(200, 150, 0, 0.2)",
      "a5": "rgba(205, 151, 0, 0.278)",
      "a6": "rgba(202, 150, 0, 0.361)",
      "a7": "rgba(202, 149, 0, 0.451)",
      "a8": "rgba(202, 148, 0, 0.561)",
      "a9": "rgba(203, 149, 0, 0.8)",
      "a10": "rgba(203, 149, 0, 0.859)",
      "a11": "rgba(202, 149, 0, 0.922)",
      "a12": "rgba(202, 149, 0, 0.969)"
    },
    "danger": {
      1: "#1c100f",
      2: "#281311",
      3: "#361413",
      4: "#471312",
      5: "#5a1112",
      6: "#711014",
      7: "#8f151c",
      8: "#b32228",
      9: "#d93539",
      10: "#f65754",
      11: "#ff9088",
      12: "#ffccc5",
      "a1": "rgba(223, 64, 64, 0.031)",
      "a2": "rgba(221, 51, 51, 0.059)",
      "a3": "rgba(219, 55, 55, 0.11)",
      "a4": "rgba(218, 56, 56, 0.161)",
      "a5": "rgba(219, 55, 59, 0.22)",
      "a6": "rgba(215, 54, 57, 0.278)",
      "a7": "rgba(216, 53, 58, 0.361)",
      "a8": "rgba(217, 53, 57, 0.471)",
      "a9": "rgba(217, 53, 57, 0.702)",
      "a10": "rgba(217, 53, 57, 0.769)",
      "a11": "rgba(217, 54, 57, 0.859)",
      "a12": "rgba(217, 53, 57, 0.949)"
    },
    "info": {
      1: "#0b1516",
      2: "#091b1f",
      3: "#00252b",
      4: "#002e36",
      5: "#003945",
      6: "#004656",
      7: "#00596c",
      8: "#00738a",
      9: "#00819a",
      10: "#00aac3",
      11: "#35c5db",
      12: "#a4eefb",
      "a1": "rgba(0, 128, 159, 0.031)",
      "a2": "rgba(0, 136, 153, 0.059)",
      "a3": "rgba(0, 127, 155, 0.11)",
      "a4": "rgba(0, 131, 155, 0.161)",
      "a5": "rgba(0, 128, 155, 0.22)",
      "a6": "rgba(0, 129, 154, 0.278)",
      "a7": "rgba(0, 127, 152, 0.361)",
      "a8": "rgba(0, 128, 153, 0.471)",
      "a9": "rgba(0, 128, 152, 0.702)",
      "a10": "rgba(0, 129, 154, 0.769)",
      "a11": "rgba(0, 129, 154, 0.859)",
      "a12": "rgba(0, 129, 154, 0.949)"
    },
    "accent": {
      1: "#1a100b",
      2: "#27140b",
      3: "#371505",
      4: "#471500",
      5: "#5b1600",
      6: "#701b00",
      7: "#8a2400",
      8: "#aa3800",
      9: "#cb4b00",
      10: "#f97937",
      11: "#ff9962",
      12: "#ffd5b9",
      "a1": "rgba(204, 77, 0, 0.039)",
      "a2": "rgba(204, 76, 0, 0.078)",
      "a3": "rgba(198, 78, 0, 0.141)",
      "a4": "rgba(205, 75, 0, 0.2)",
      "a5": "rgba(205, 75, 0, 0.278)",
      "a6": "rgba(202, 75, 0, 0.361)",
      "a7": "rgba(204, 75, 0, 0.451)",
      "a8": "rgba(203, 75, 0, 0.561)",
      "a9": "rgba(204, 75, 0, 0.8)",
      "a10": "rgba(204, 76, 0, 0.859)",
      "a11": "rgba(203, 75, 0, 0.922)",
      "a12": "rgba(203, 75, 0, 0.949)"
    },
    "black": {
      "a1": "rgba(0, 0, 0, 0.051)",
      "a2": "rgba(0, 0, 0, 0.102)",
      "a3": "rgba(0, 0, 0, 0.149)",
      "a4": "rgba(0, 0, 0, 0.2)",
      "a5": "rgba(0, 0, 0, 0.302)",
      "a6": "rgba(0, 0, 0, 0.4)",
      "a7": "rgba(0, 0, 0, 0.502)",
      "a8": "rgba(0, 0, 0, 0.6)",
      "a9": "rgba(0, 0, 0, 0.702)",
      "a10": "rgba(0, 0, 0, 0.8)",
      "a11": "rgba(0, 0, 0, 0.902)",
      "a12": "rgba(0, 0, 0, 0.949)"
    },
    "white": {
      "a1": "rgba(255, 255, 255, 0.051)",
      "a2": "rgba(245, 255, 255, 0.102)",
      "a3": "rgba(255, 255, 255, 0.149)",
      "a4": "rgba(255, 255, 255, 0.2)",
      "a5": "rgba(252, 255, 255, 0.302)",
      "a6": "rgba(255, 255, 255, 0.4)",
      "a7": "rgba(253, 255, 255, 0.502)",
      "a8": "rgba(255, 255, 255, 0.6)",
      "a9": "rgba(254, 255, 255, 0.702)",
      "a10": "rgba(255, 255, 255, 0.8)",
      "a11": "rgba(254, 255, 255, 0.902)",
      "a12": "rgba(255, 255, 255, 0.949)"
    }
  },
  "dark-oled": {
    "neutral": {
      1: "#000000",
      2: "#090b0f",
      3: "#14161b",
      4: "#1e2026",
      5: "#272a30",
      6: "#32353c",
      7: "#40444b",
      8: "#52575f",
      9: "#666a74",
      10: "#777c86",
      11: "#b4b7bf",
      12: "#eceef3",
      "a1": "transparent",
      "a2": "rgba(255, 255, 255, 0.035)",
      "a3": "rgba(255, 255, 255, 0.071)",
      "a4": "rgba(255, 255, 255, 0.11)",
      "a5": "rgba(255, 255, 255, 0.129)",
      "a6": "rgba(255, 255, 255, 0.169)",
      "a7": "rgba(255, 255, 255, 0.231)",
      "a8": "rgba(255, 255, 255, 0.329)",
      "a9": "rgba(255, 255, 255, 0.388)",
      "a10": "rgba(255, 255, 255, 0.522)",
      "a11": "rgba(255, 255, 255, 0.69)",
      "a12": "rgba(255, 255, 255, 0.929)"
    },
    "primary": {
      1: "#010204",
      2: "#11192a",
      3: "#121f3d",
      4: "#132451",
      5: "#142b67",
      6: "#183481",
      7: "#2043a3",
      8: "#2f58c8",
      9: "#3d6ded",
      10: "#578bff",
      11: "#7caeff",
      12: "#c7e1ff",
      "a1": "rgba(64, 96, 223, 0.031)",
      "a2": "rgba(68, 102, 238, 0.059)",
      "a3": "rgba(64, 109, 237, 0.11)",
      "a4": "rgba(62, 112, 236, 0.161)",
      "a5": "rgba(59, 109, 237, 0.22)",
      "a6": "rgba(61, 108, 237, 0.278)",
      "a7": "rgba(61, 108, 238, 0.361)",
      "a8": "rgba(62, 108, 238, 0.471)",
      "a9": "rgba(61, 110, 236, 0.702)",
      "a10": "rgba(61, 109, 237, 0.769)",
      "a11": "rgba(61, 109, 238, 0.859)",
      "a12": "rgba(61, 109, 237, 0.949)"
    },
    "success": {
      1: "#000201",
      2: "#0b1b11",
      3: "#062513",
      4: "#002f15",
      5: "#003a18",
      6: "#00491d",
      7: "#005c26",
      8: "#007734",
      9: "#00883d",
      10: "#00ae63",
      11: "#50cb85",
      12: "#b6f0c9",
      "a1": "rgba(0, 128, 64, 0.031)",
      "a2": "rgba(0, 136, 68, 0.059)",
      "a3": "rgba(0, 137, 64, 0.11)",
      "a4": "rgba(0, 137, 62, 0.161)",
      "a5": "rgba(0, 137, 59, 0.22)",
      "a6": "rgba(0, 136, 61, 0.278)",
      "a7": "rgba(0, 136, 61, 0.361)",
      "a8": "rgba(0, 136, 62, 0.471)",
      "a9": "rgba(0, 135, 61, 0.702)",
      "a10": "rgba(0, 137, 61, 0.769)",
      "a11": "rgba(0, 136, 61, 0.859)",
      "a12": "rgba(0, 136, 61, 0.949)"
    },
    "warning": {
      1: "#030200",
      2: "#1e1604",
      3: "#2b1c00",
      4: "#382300",
      5: "#472b00",
      6: "#583500",
      7: "#6e4300",
      8: "#885700",
      9: "#ca9500",
      10: "#d7a310",
      11: "#ecbb48",
      12: "#ffe3a5",
      "a1": "rgba(204, 153, 0, 0.039)",
      "a2": "rgba(204, 153, 0, 0.078)",
      "a3": "rgba(198, 149, 0, 0.141)",
      "a4": "rgba(200, 150, 0, 0.2)",
      "a5": "rgba(205, 151, 0, 0.278)",
      "a6": "rgba(202, 150, 0, 0.361)",
      "a7": "rgba(202, 149, 0, 0.451)",
      "a8": "rgba(202, 148, 0, 0.561)",
      "a9": "rgba(203, 149, 0, 0.8)",
      "a10": "rgba(203, 149, 0, 0.859)",
      "a11": "rgba(202, 149, 0, 0.922)",
      "a12": "rgba(202, 149, 0, 0.969)"
    },
    "danger": {
      1: "#040101",
      2: "#281311",
      3: "#361413",
      4: "#471312",
      5: "#5a1112",
      6: "#711014",
      7: "#8f151c",
      8: "#b32228",
      9: "#d93539",
      10: "#f65754",
      11: "#ff9088",
      12: "#ffccc5",
      "a1": "rgba(223, 64, 64, 0.031)",
      "a2": "rgba(221, 51, 51, 0.059)",
      "a3": "rgba(219, 55, 55, 0.11)",
      "a4": "rgba(218, 56, 56, 0.161)",
      "a5": "rgba(219, 55, 59, 0.22)",
      "a6": "rgba(215, 54, 57, 0.278)",
      "a7": "rgba(216, 53, 58, 0.361)",
      "a8": "rgba(217, 53, 57, 0.471)",
      "a9": "rgba(217, 53, 57, 0.702)",
      "a10": "rgba(217, 53, 57, 0.769)",
      "a11": "rgba(217, 54, 57, 0.859)",
      "a12": "rgba(217, 53, 57, 0.949)"
    },
    "info": {
      1: "#000202",
      2: "#091b1f",
      3: "#00252b",
      4: "#002e36",
      5: "#003945",
      6: "#004656",
      7: "#00596c",
      8: "#00738a",
      9: "#00819a",
      10: "#00aac3",
      11: "#35c5db",
      12: "#a4eefb",
      "a1": "rgba(0, 128, 159, 0.031)",
      "a2": "rgba(0, 136, 153, 0.059)",
      "a3": "rgba(0, 127, 155, 0.11)",
      "a4": "rgba(0, 131, 155, 0.161)",
      "a5": "rgba(0, 128, 155, 0.22)",
      "a6": "rgba(0, 129, 154, 0.278)",
      "a7": "rgba(0, 127, 152, 0.361)",
      "a8": "rgba(0, 128, 153, 0.471)",
      "a9": "rgba(0, 128, 152, 0.702)",
      "a10": "rgba(0, 129, 154, 0.769)",
      "a11": "rgba(0, 129, 154, 0.859)",
      "a12": "rgba(0, 129, 154, 0.949)"
    },
    "accent": {
      1: "#040100",
      2: "#27140b",
      3: "#371505",
      4: "#471500",
      5: "#5b1600",
      6: "#701b00",
      7: "#8a2400",
      8: "#aa3800",
      9: "#cb4b00",
      10: "#f97937",
      11: "#ff9962",
      12: "#ffd5b9",
      "a1": "rgba(204, 77, 0, 0.039)",
      "a2": "rgba(204, 76, 0, 0.078)",
      "a3": "rgba(198, 78, 0, 0.141)",
      "a4": "rgba(205, 75, 0, 0.2)",
      "a5": "rgba(205, 75, 0, 0.278)",
      "a6": "rgba(202, 75, 0, 0.361)",
      "a7": "rgba(204, 75, 0, 0.451)",
      "a8": "rgba(203, 75, 0, 0.561)",
      "a9": "rgba(204, 75, 0, 0.8)",
      "a10": "rgba(204, 76, 0, 0.859)",
      "a11": "rgba(203, 75, 0, 0.922)",
      "a12": "rgba(203, 75, 0, 0.949)"
    },
    "black": {
      "a1": "rgba(0, 0, 0, 0.051)",
      "a2": "rgba(0, 0, 0, 0.102)",
      "a3": "rgba(0, 0, 0, 0.149)",
      "a4": "rgba(0, 0, 0, 0.2)",
      "a5": "rgba(0, 0, 0, 0.302)",
      "a6": "rgba(0, 0, 0, 0.4)",
      "a7": "rgba(0, 0, 0, 0.502)",
      "a8": "rgba(0, 0, 0, 0.6)",
      "a9": "rgba(0, 0, 0, 0.702)",
      "a10": "rgba(0, 0, 0, 0.8)",
      "a11": "rgba(0, 0, 0, 0.902)",
      "a12": "rgba(0, 0, 0, 0.949)"
    },
    "white": {
      "a1": "rgba(255, 255, 255, 0.051)",
      "a2": "rgba(245, 255, 255, 0.102)",
      "a3": "rgba(255, 255, 255, 0.149)",
      "a4": "rgba(255, 255, 255, 0.2)",
      "a5": "rgba(252, 255, 255, 0.302)",
      "a6": "rgba(255, 255, 255, 0.4)",
      "a7": "rgba(253, 255, 255, 0.502)",
      "a8": "rgba(255, 255, 255, 0.6)",
      "a9": "rgba(254, 255, 255, 0.702)",
      "a10": "rgba(255, 255, 255, 0.8)",
      "a11": "rgba(254, 255, 255, 0.902)",
      "a12": "rgba(255, 255, 255, 0.949)"
    }
  }
} as const;

export const radii = {
  "sharp": {
    0: 0,
    1: 2,
    2: 4,
    3: 6,
    4: 8,
    5: 12,
    6: 16,
    7: 24,
    "full": 9999,
    "xs": 0,
    "sm": 2,
    "md": 2,
    "lg": 4,
    "xl": 4,
    "2xl": 6,
    "element": 2,
    "surface": 4,
    "badge": 9999,
    "checkbox": 2,
    "checkboxCard": 4,
    "textarea": 2,
    "kbd": 0,
    "control": 2,
    "input": 2,
    "controlAction": 2,
    "button": 4,
    "buttonGroup": 4,
    "action": 2,
    "copyButton": 2,
    "toggle": 4,
    "paginationButton": 4,
    "tabsTrigger": 4,
    "tabsBoxed": 2,
    "toastAction": 4,
    "chip": 9999,
    "selectContent": 4,
    "tooltip": 2,
    "command": 4,
    "code": 2,
    "codeInline": 2,
    "colorPicker": 4,
    "colorPickerPanel": 2,
    "colorPickerField": 2,
    "dateField": 2,
    "dateSegment": 2,
    "dateTrigger": 2,
    "dateCell": 2,
    "dateContent": 4,
    "timePickerSurface": 4,
    "timePickerInner": 2,
    "bottomNav": 4,
    "alert": 2,
    "card": 4,
    "dialog": 4,
    "alertDialog": 4,
    "drawer": 4,
    "toast": 4,
    "dataTable": 4,
    "radioCard": 4,
    "radioCardIcon": 2,
    "segmented": 2,
    "navItem": 2,
    "breadcrumbItem": 2,
    "treeItem": 2,
    "editorBlock": 2,
    "editorSurface": 4,
    "editorPopover": 4,
    "editorControl": 4,
    "editorControlSm": 2,
    "yooptaBlock": 2,
    "yooptaSurface": 4,
    "yooptaPopover": 4,
    "yooptaInline": 2,
    "yooptaControl": 2,
    "fileUploadDropzone": 4,
    "fileUploadPreview": 2,
    "fileUploadRemove": 2,
    "pillRadio": 9999,
    "pillCheckbox": 9999,
    "scrollbarThumb": 2
  },
  "soft": {
    0: 0,
    1: 2,
    2: 4,
    3: 6,
    4: 8,
    5: 12,
    6: 16,
    7: 24,
    "full": 9999,
    "xs": 4,
    "sm": 8,
    "md": 12,
    "lg": 20,
    "xl": 28,
    "2xl": 32,
    "element": 8,
    "surface": 20,
    "badge": 9999,
    "checkbox": 8,
    "checkboxCard": 20,
    "textarea": 12,
    "kbd": 4,
    "control": 12,
    "input": 12,
    "controlAction": 8,
    "button": 20,
    "buttonGroup": 20,
    "action": 8,
    "copyButton": 8,
    "toggle": 20,
    "paginationButton": 20,
    "tabsTrigger": 20,
    "tabsBoxed": 8,
    "toastAction": 20,
    "chip": 9999,
    "selectContent": 20,
    "tooltip": 8,
    "command": 20,
    "code": 12,
    "codeInline": 8,
    "colorPicker": 20,
    "colorPickerPanel": 12,
    "colorPickerField": 12,
    "dateField": 12,
    "dateSegment": 8,
    "dateTrigger": 8,
    "dateCell": 8,
    "dateContent": 20,
    "timePickerSurface": 20,
    "timePickerInner": 12,
    "bottomNav": 20,
    "alert": 12,
    "card": 20,
    "dialog": 28,
    "alertDialog": 28,
    "drawer": 28,
    "toast": 20,
    "dataTable": 8,
    "radioCard": 20,
    "radioCardIcon": 8,
    "segmented": 12,
    "navItem": 8,
    "breadcrumbItem": 8,
    "treeItem": 8,
    "editorBlock": 12,
    "editorSurface": 20,
    "editorPopover": 20,
    "editorControl": 20,
    "editorControlSm": 8,
    "yooptaBlock": 12,
    "yooptaSurface": 20,
    "yooptaPopover": 20,
    "yooptaInline": 8,
    "yooptaControl": 8,
    "fileUploadDropzone": 20,
    "fileUploadPreview": 8,
    "fileUploadRemove": 8,
    "pillRadio": 9999,
    "pillCheckbox": 9999,
    "scrollbarThumb": 6
  },
  "round": {
    0: 0,
    1: 2,
    2: 4,
    3: 6,
    4: 8,
    5: 12,
    6: 16,
    7: 24,
    "full": 9999,
    "xs": 6,
    "sm": 8,
    "md": 16,
    "lg": 24,
    "xl": 32,
    "2xl": 40,
    "element": 8,
    "surface": 24,
    "badge": 9999,
    "checkbox": 8,
    "checkboxCard": 24,
    "textarea": 16,
    "kbd": 6,
    "control": 16,
    "input": 16,
    "controlAction": 8,
    "button": 24,
    "buttonGroup": 24,
    "action": 8,
    "copyButton": 8,
    "toggle": 24,
    "paginationButton": 24,
    "tabsTrigger": 24,
    "tabsBoxed": 8,
    "toastAction": 24,
    "chip": 9999,
    "selectContent": 24,
    "tooltip": 8,
    "command": 24,
    "code": 16,
    "codeInline": 8,
    "colorPicker": 24,
    "colorPickerPanel": 16,
    "colorPickerField": 16,
    "dateField": 16,
    "dateSegment": 8,
    "dateTrigger": 8,
    "dateCell": 8,
    "dateContent": 24,
    "timePickerSurface": 24,
    "timePickerInner": 16,
    "bottomNav": 24,
    "alert": 16,
    "card": 24,
    "dialog": 32,
    "alertDialog": 32,
    "drawer": 32,
    "toast": 24,
    "dataTable": 8,
    "radioCard": 24,
    "radioCardIcon": 8,
    "segmented": 16,
    "navItem": 8,
    "breadcrumbItem": 8,
    "treeItem": 8,
    "editorBlock": 16,
    "editorSurface": 24,
    "editorPopover": 24,
    "editorControl": 24,
    "editorControlSm": 8,
    "yooptaBlock": 16,
    "yooptaSurface": 24,
    "yooptaPopover": 24,
    "yooptaInline": 8,
    "yooptaControl": 8,
    "fileUploadDropzone": 24,
    "fileUploadPreview": 8,
    "fileUploadRemove": 8,
    "pillRadio": 9999,
    "pillCheckbox": 9999,
    "scrollbarThumb": 6
  },
  "pill": {
    0: 0,
    1: 2,
    2: 4,
    3: 6,
    4: 8,
    5: 12,
    6: 16,
    7: 24,
    "full": 9999,
    "xs": 8,
    "sm": 12,
    "md": 16,
    "lg": 24,
    "xl": 32,
    "2xl": 40,
    "element": 12,
    "surface": 24,
    "badge": 9999,
    "checkbox": 8,
    "checkboxCard": 24,
    "textarea": 16,
    "kbd": 6,
    "control": 16,
    "input": 16,
    "controlAction": 8,
    "button": 9999,
    "buttonGroup": 9999,
    "action": 9999,
    "copyButton": 9999,
    "toggle": 9999,
    "paginationButton": 9999,
    "tabsTrigger": 9999,
    "tabsBoxed": 8,
    "toastAction": 9999,
    "chip": 9999,
    "selectContent": 24,
    "tooltip": 8,
    "command": 24,
    "code": 16,
    "codeInline": 8,
    "colorPicker": 24,
    "colorPickerPanel": 16,
    "colorPickerField": 16,
    "dateField": 16,
    "dateSegment": 8,
    "dateTrigger": 8,
    "dateCell": 8,
    "dateContent": 24,
    "timePickerSurface": 24,
    "timePickerInner": 16,
    "bottomNav": 24,
    "alert": 16,
    "card": 24,
    "dialog": 32,
    "alertDialog": 32,
    "drawer": 32,
    "toast": 24,
    "dataTable": 8,
    "radioCard": 24,
    "radioCardIcon": 8,
    "segmented": 9999,
    "navItem": 12,
    "breadcrumbItem": 12,
    "treeItem": 12,
    "editorBlock": 16,
    "editorSurface": 24,
    "editorPopover": 24,
    "editorControl": 9999,
    "editorControlSm": 9999,
    "yooptaBlock": 16,
    "yooptaSurface": 24,
    "yooptaPopover": 24,
    "yooptaInline": 8,
    "yooptaControl": 9999,
    "fileUploadDropzone": 24,
    "fileUploadPreview": 8,
    "fileUploadRemove": 9999,
    "pillRadio": 9999,
    "pillCheckbox": 9999,
    "scrollbarThumb": 6
  }
} as const;

export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  7: 28,
  8: 32,
  9: 36,
  10: 40,
  11: 44,
  12: 48,
  14: 56,
  16: 64,
  20: 80,
  24: 96,
  28: 112,
  32: 128,
  36: 144,
  40: 160,
  44: 176,
  48: 192,
  52: 208,
  56: 224,
  60: 240,
  64: 256,
  72: 288,
  80: 320,
  96: 384,
  "px": 1,
  0.5: 2,
  1.5: 6,
  2.5: 10,
  3.5: 14
} as const;

export const spacing = {
  "surfacePaddingInline": 24,
  "surfacePaddingBlock": 24,
  "slotGap": 16,
  "stackGap": 12,
  "clusterGap": 8,
  "labelGap": 6,
  "controlPaddingInline": 12,
  "controlPaddingInlineEmphasis": 16,
  "gapIconCompact": 4,
  "gapIcon": 8,
  "gapRelated": 12,
  "gapGroup": 16,
  "gapSection": 24,
  "insetControl": 12,
  "insetSurface": 24
} as const;

export const pointerSizes = {
  "2xs": 24,
  "xs": 28,
  "sm": 32,
  "md": 36,
  "lg": 40,
  "xl": 44,
  "2xl": 52,
  "3xl": 64
} as const;

export const layout = {
  "surfaceWidthXs": 320,
  "surfaceWidthSm": 384,
  "surfaceWidthMd": 512,
  "surfaceWidthLg": 768,
  "surfaceWidthXl": 1024,
  "surfaceWidth2xl": 1280,
  "containerWidthXs": 320,
  "containerWidthSm": 640,
  "containerWidthMd": 768,
  "containerWidthLg": 1024,
  "containerWidthXl": 1280,
  "containerWidth2xl": 1536,
  "sectionPaddingNone": 0,
  "sectionPaddingXs": 16,
  "sectionPaddingSm": 32,
  "sectionPaddingMd": 48,
  "sectionPaddingLg": 64,
  "sectionPaddingXl": 96,
  "sectionPadding2xl": 128,
  "sectionPadding3xl": 160,
  "sectionGutterNone": 0,
  "sectionGutterXs": 12,
  "sectionGutterSm": 16,
  "sectionGutterMd": 24,
  "sectionGutterLg": 32,
  "sectionGutterXl": 48,
  "rowGapNone": 0,
  "rowGapXs": 8,
  "rowGapSm": 12,
  "rowGapMd": 16,
  "rowGapLg": 24,
  "rowGapXl": 32,
  "rowGap2xl": 48,
  "rowCols1": 1,
  "rowCols2": 2,
  "rowCols3": 3,
  "rowCols4": 4,
  "rowCols6": 6,
  "rowCols8": 8,
  "rowCols12": 12,
  "sidebarWidthSm": 192,
  "sidebarWidthMd": 256,
  "sidebarWidthLg": 320,
  "sidebarWidthXl": 384,
  "sidebarRailWidth": 56,
  "containerWidth": 1280,
  "containerGutter": 24,
  "sectionPaddingBlock": 64,
  "sectionPaddingInline": 24,
  "sectionGap": 32,
  "rowGap": 16,
  "rowColGap": 16,
  "rowRowGap": 16,
  "rowCols": 12,
  "rowMinCol": 256,
  "sidebarWidth": 256,
  "sidebarRail": 56,
  "sidebarGap": 4,
  "appChromeRow": 40,
  "containerWidthDefault": 1280,
  "containerGutterDefault": 24,
  "sectionPaddingBlockDefault": 64,
  "sectionPaddingInlineDefault": 24,
  "sectionGapDefault": 32,
  "rowGapDefault": 16,
  "rowColGapDefault": 16,
  "rowRowGapDefault": 16,
  "rowColsDefault": 12,
  "rowMinColDefault": 256,
  "sidebarWidthDefault": 256,
  "sidebarRailDefault": 56,
  "sidebarGapDefault": 4
} as const;

export const breakpoints = {
  "sm": 640,
  "md": 768,
  "lg": 1024,
  "xl": 1280,
  "2xl": 1536
} as const;

export const focusRing = {
  "width": 2,
  "offset": 2
} as const;

export const fontSizes = {
  "xs": 12,
  "sm": 14,
  "base": 16,
  "lg": 18,
  "xl": 20,
  "2xl": 24,
  "3xl": 30,
  "4xl": 36,
  "5xl": 48,
  "6xl": 60
} as const;

export const leading = {
  "none": 1,
  "tight": 1.25,
  "snug": 1.375,
  "normal": 1.5,
  "relaxed": 1.625,
  "loose": 2
} as const;

export const fontWeights = {
  "normal": "400",
  "medium": "500",
  "semibold": "600",
  "bold": "700"
} as const;

export const tracking = {
  "tighter": -0.05,
  "tight": -0.025,
  "normal": 0,
  "wide": 0.025,
  "wider": 0.05,
  "widest": 0.1
} as const;

export const shadows = {
  "ink": "none",
  "strength": "none",
  "xs": "0px 1px 2px 0px rgba(20, 20, 39, 0.051)",
  "sm": "0px 1px 3px 0px rgba(20, 20, 39, 0.102), 0px 1px 2px -1px rgba(20, 20, 39, 0.102)",
  "md": "0px 4px 6px -1px rgba(20, 20, 39, 0.102), 0px 2px 4px -2px rgba(20, 20, 39, 0.102)",
  "lg": "0px 10px 15px -3px rgba(20, 20, 39, 0.102), 0px 4px 6px -4px rgba(20, 20, 39, 0.102)",
  "xl": "0px 20px 25px -5px rgba(20, 20, 39, 0.102), 0px 8px 10px -6px rgba(20, 20, 39, 0.102)",
  "2xl": "0px 25px 50px -12px rgba(16, 24, 36, 0.251)",
  "inner": "inset 0px 2px 4px 0px rgba(20, 20, 39, 0.051)",
  "none": "none"
} as const;

export const elevation = {
  "flat": "none",
  "resting": "0px 1px 2px 0px rgba(20, 20, 39, 0.051)",
  "raised": "0px 1px 3px 0px rgba(20, 20, 39, 0.102), 0px 1px 2px -1px rgba(20, 20, 39, 0.102)",
  "floating": "0px 10px 15px -3px rgba(20, 20, 39, 0.102), 0px 4px 6px -4px rgba(20, 20, 39, 0.102)",
  "modal": "0px 20px 25px -5px rgba(20, 20, 39, 0.102), 0px 8px 10px -6px rgba(20, 20, 39, 0.102)"
} as const;

export const layers = {
  "hide": -1,
  "base": 0,
  "docked": 10,
  "sticky": 1100,
  "banner": 1200,
  "overlay": 1300,
  "modal": 1400,
  "dropdown": 1500,
  "popover": 1500,
  "toast": 1700,
  "tooltip": 1800
} as const;

export const opacity = {
  0: 0,
  5: 0.05,
  10: 0.1,
  20: 0.2,
  25: 0.25,
  30: 0.3,
  40: 0.4,
  50: 0.5,
  60: 0.6,
  70: 0.7,
  75: 0.75,
  80: 0.8,
  90: 0.9,
  95: 0.95,
  100: 1,
  "disabled": 0.5
} as const;

export const stateOpacity = {
  "hover": 0.08,
  "pressed": 0.12,
  "focus": 0.12
} as const;

export const durations = {
  "fastest": 50,
  "fast": 100,
  "normal": 200,
  "slow": 300,
  "slower": 400,
  "slowest": 500
} as const;

export const easings = {
  "in": [
    0.4,
    0,
    1,
    1
  ],
  "out": [
    0,
    0,
    0.2,
    1
  ],
  "inOut": [
    0.4,
    0,
    0.2,
    1
  ],
  "bounce": [
    0.34,
    1.56,
    0.64,
    1
  ],
  "spring": [
    0.22,
    1.2,
    0.36,
    1
  ],
  "ios": [
    0.32,
    0.72,
    0,
    1
  ],
  "swift": [
    0.23,
    1,
    0.32,
    1
  ],
  "fluid": [
    0.22,
    1,
    0.36,
    1
  ]
} as const;

export const springLaws = {
  "press": {
    "omega": 16,
    "zeta": 0.6
  },
  "swell": {
    "omega": 17,
    "zeta": 0.42
  },
  "slide": {
    "omega": 14,
    "zeta": 0.75
  },
  "settle": {
    "omega": 15.708,
    "zeta": 0.85
  },
  "bud": {
    "omega": 10.8,
    "zeta": 0.75
  },
  "gel": {
    "omega": 12.566,
    "zeta": 0.58
  },
  "quick": {
    "omega": 31.46,
    "zeta": 1
  },
  "drag": {
    "omega": 40,
    "zeta": 0.999
  }
} as const;

```

## native/packages/native-core/src/VirtariProvider.tsx

```tsx
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AccessibilityInfo, I18nManager, Platform, StyleSheet, View, useColorScheme } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { createTheme, type ThemeOptions } from "@virtari-packages/native-tokens";
import { PortalHost } from "./portal";
import { GlassLayerContext, type GlassLayer } from "./surface";
import { EnvironmentContext, directionProps, type Direction, type Environment } from "./theme";

export interface VirtariProviderProps extends Omit<ThemeOptions, "scheme" | "highContrast" | "reduceTransparency"> {
  /** `system` follows the device. */
  theme?: "system" | NonNullable<ThemeOptions["scheme"]>;
  /** Defaults to the device's layout direction. */
  dir?: Direction;
  /** `system` follows the device's Reduce Motion setting. */
  motion?: "system" | "full" | "reduced";
  /** What draws glass, from `@virtari-packages/native-glass`. Without it glass surfaces are solid. */
  glass?: GlassLayer;
  children?: ReactNode;
}

type Setting = "reduceMotionChanged" | "reduceTransparencyChanged" | "highTextContrastChanged" | "darkerSystemColorsChanged";

function useSetting(read: (() => Promise<boolean>) | undefined, event: Setting, enabled = true) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!enabled || !read) return;
    let live = true;
    read().then((value) => { if (live) setOn(!!value); }, () => {});
    const subscription = AccessibilityInfo.addEventListener(event, (value) => setOn(!!value));
    return () => { live = false; subscription?.remove?.(); };
  // The reader is a static platform function.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event, enabled]);
  return enabled && on;
}

/** Theme, gestures, safe areas and the place overlays are drawn. Put one at the root of the app. */
export function VirtariProvider({ theme: wanted = "system", dir, motion = "system", glass, radius, surfaceStyle, density, colors, fonts, children }: VirtariProviderProps) {
  const device = useColorScheme();
  const ios = Platform.OS === "ios", android = Platform.OS === "android";
  const systemReduced = useSetting(AccessibilityInfo.isReduceMotionEnabled, "reduceMotionChanged", motion === "system");
  const reduceTransparency = useSetting(AccessibilityInfo.isReduceTransparencyEnabled, "reduceTransparencyChanged", ios);
  const darkerColors = useSetting(AccessibilityInfo.isDarkerSystemColorsEnabled, "darkerSystemColorsChanged", ios);
  const contrastText = useSetting(AccessibilityInfo.isHighTextContrastEnabled, "highTextContrastChanged", android);
  const highContrast = darkerColors || contrastText;
  const scheme = wanted === "system" ? (device === "dark" ? "dark" : "light") : wanted;
  const direction: Direction = dir ?? (I18nManager.isRTL ? "rtl" : "ltr");
  const reducedMotion = motion === "reduced" || (motion === "system" && systemReduced);

  const environment = useMemo<Environment>(() => {
    const options: ThemeOptions = { scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency };
    return { options, theme: createTheme(options), direction, reducedMotion };
  }, [scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency, direction, reducedMotion]);

  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <EnvironmentContext.Provider value={environment}>
          <GlassLayerContext.Provider value={glass ?? null}>
            <View
              style={[styles.fill, { direction, backgroundColor: environment.theme.surface.canvas }]}
              {...directionProps(direction)}
            >
              <PortalHost>{children}</PortalHost>
            </View>
          </GlassLayerContext.Provider>
        </EnvironmentContext.Provider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });

```

## native/packages/native-core/src/theme.tsx

```tsx
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { Platform, StyleSheet, View, type ImageStyle, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import { createTheme, mergeColors, type Theme, type ThemeOptions } from "@virtari-packages/native-tokens";

export type Direction = "ltr" | "rtl";

export interface Environment {
  options: ThemeOptions;
  theme: Theme;
  direction: Direction;
  /** Movement is off: springs land at once and only short fades remain. */
  reducedMotion: boolean;
}

export const EnvironmentContext = createContext<Environment | null>(null);
const fallback: Environment = { options: {}, theme: createTheme(), direction: "ltr", reducedMotion: false };

export const useEnvironment = (): Environment => useContext(EnvironmentContext) ?? fallback;
export const useTheme = (): Theme => useEnvironment().theme;
export const useReducedMotion = (): boolean => useEnvironment().reducedMotion;
/** `dir` props win over the provider. Use it for transforms and gestures; layout mirrors by itself with start and end styles. */
export const useDirection = (dir?: Direction): Direction => {
  const inherited = useEnvironment().direction;
  return dir ?? inherited;
};

/** Spread on a view to set the direction of everything inside. Web needs the attribute, native needs the style. */
export const directionProps = (direction: Direction): { dir?: Direction } => (Platform.OS === "web" ? { dir: direction } : {});

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

/**
 * Styles that read the theme. They are created once per theme and shared by every instance:
 *
 *   const useStyles = createStyles((t) => ({ root: { padding: t.spacing.slotGap } }));
 */
export function createStyles<T extends NamedStyles<T>>(factory: (theme: Theme) => T & NamedStyles<T>): () => T {
  const made = new WeakMap<Theme, T>();
  return function useStyles() {
    const theme = useTheme();
    let styles = made.get(theme);
    if (!styles) made.set(theme, (styles = StyleSheet.create(factory(theme)) as T));
    return styles;
  };
}

export interface ThemeScopeProps extends ThemeOptions, Pick<ViewProps, "style"> {
  dir?: Direction;
  children?: ReactNode;
}

/** Changes the theme for one part of the tree. Anything not given is inherited, and overlays opened inside keep it. */
export function ThemeScope({ children, style, dir, scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency }: ThemeScopeProps) {
  const parent = useEnvironment();
  const value = useMemo<Environment>(() => {
    const given = Object.fromEntries(
      Object.entries({ scheme, radius, surfaceStyle, density, highContrast, reduceTransparency }).filter(([, v]) => v !== undefined),
    );
    const options: ThemeOptions = {
      ...parent.options, ...given,
      ...(colors ? { colors: mergeColors(parent.options.colors, colors) } : null),
      ...(fonts ? { fonts: { ...parent.options.fonts, ...fonts } } : null),
    };
    return { ...parent, options, theme: createTheme(options), direction: dir ?? parent.direction };
  }, [parent, dir, scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency]);
  return (
    <EnvironmentContext.Provider value={value}>
      <View {...directionProps(value.direction)} style={[{ direction: value.direction }, style]}>{children}</View>
    </EnvironmentContext.Provider>
  );
}

```