## native/packages/native-tokens/src/createTheme.ts

```tsx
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
      borderInputFocus: overrides.borderInputFocus ?? overrides.primarySolid,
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
    radius: mode.radius && options.radius === undefined ? { ...radii[radius], ...mode.radius } : radii[radius],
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

const colorsDark = {
  "white": "#ffffff",
  "black": "#000000",
  "bg": "#111015",
  "bgSubtle": "#18171d",
  "bgMuted": "#201f26",
  "bgDisabled": "#201f26",
  "bgInverse": "#ebeaf0",
  "surfaceContainerLow": "#18171d",
  "surfaceContainer": "#201f26",
  "surfaceContainerHigh": "#28272e",
  "surfaceField": "rgba(255, 255, 255, 0.071)",
  "primaryContainer": "#2c155a",
  "onPrimaryContainer": "#e1ddfd",
  "onSurfaceVariant": "#b7b6c0",
  "surface": "#111015",
  "surfaceSunken": "#08070b",
  "surfaceRaised": "#18171d",
  "surfaceOverlay": "#18171d",
  "surfaceHover": "rgba(255, 255, 255, 0.071)",
  "surfaceActive": "rgba(255, 255, 255, 0.11)",
  "surfaceSelected": "#221643",
  "surfaceInverse": "#ebeaf0",
  "segmentSelected": "#2f2e36",
  "scrim": "rgba(0, 0, 0, 0.502)",
  "scrimLight": "rgba(0, 0, 0, 0.2)",
  "scrimStrong": "rgba(0, 0, 0, 0.702)",
  "shadowTintLow": "rgba(0, 0, 0, 0.149)",
  "shadowTint": "rgba(0, 0, 0, 0.302)",
  "shadowTintStrong": "rgba(0, 0, 0, 0.502)",
  "highlightTint": "rgba(255, 255, 255, 0.149)",
  "highlightTintStrong": "rgba(253, 255, 255, 0.502)",
  "text": "#ebeaf0",
  "textMuted": "#b7b6c0",
  "textSubtle": "#b7b6c0",
  "textDisabled": "#6c6a76",
  "textPlaceholder": "#b7b6c0",
  "textLink": "#b9a9fe",
  "textLinkHover": "#c9befe",
  "textLinkVisited": "#e1ddfd",
  "textInverse": "#111015",
  "textSelection": "#ebeaf0",
  "onSolid": "#ffffff",
  "icon": "#ebeaf0",
  "iconMuted": "#b7b6c0",
  "iconSubtle": "#b7b6c0",
  "iconDisabled": "#6c6a76",
  "iconInverse": "#111015",
  "iconOnPrimary": "#ffffff",
  "iconOnSuccess": "#ffffff",
  "iconOnWarning": "#000000",
  "iconOnDanger": "#ffffff",
  "iconOnInfo": "#ffffff",
  "iconOnAccent": "#091003",
  "iconPrimary": "#b9a9fe",
  "iconSuccess": "#50cb85",
  "iconWarning": "#ecbb48",
  "iconDanger": "#d93539",
  "iconInfo": "#00819a",
  "iconAccent": "#a7e955",
  "border": "#46454f",
  "borderMuted": "#393841",
  "borderSubtle": "#393841",
  "borderStrong": "#585662",
  "borderDisabled": "#2f2e36",
  "borderInteractive": "#6c6a76",
  "borderInput": "#46454f",
  "borderInputHover": "#585662",
  "borderInputFocus": "#8548fe",
  "borderFocus": "#8548fe",
  "divider": "rgba(255, 255, 255, 0.169)",
  "borderPrimary": "#5718b5",
  "borderPrimaryStrong": "#8548fe",
  "borderSuccess": "#005c26",
  "borderSuccessStrong": "#00883d",
  "borderWarning": "#6e4300",
  "borderWarningStrong": "#ca9500",
  "borderDanger": "#8f151c",
  "borderDangerStrong": "#d93539",
  "borderInfo": "#00596c",
  "borderInfoStrong": "#00819a",
  "borderAccent": "#385802",
  "borderAccentStrong": "#a7e955",
  "ring": "#9a79fe",
  "ringOffset": "#111015",
  "ringError": "#d93539",
  "ringSuccess": "#00883d",
  "ringWarning": "#ca9500",
  "skeleton": "#201f26",
  "skeletonShimmer": "#28272e",
  "hover": "rgba(255, 255, 255, 0.071)",
  "active": "rgba(255, 255, 255, 0.11)",
  "pressed": "rgba(255, 255, 255, 0.129)",
  "disabledOverlay": "rgba(255, 255, 255, 0.071)",
  "selectionBg": "rgba(131, 75, 255, 0.161)",
  "selectionText": "#ebeaf0",
  "onPrimary": "#ffffff",
  "onSuccess": "#ffffff",
  "onWarning": "#000000",
  "onDanger": "#ffffff",
  "onInfo": "#ffffff",
  "onAccent": "#091003",
  "primaryBgSubtle": "#1a152d",
  "primaryBg": "#221643",
  "primaryBgHover": "#2c155a",
  "primaryBgActive": "#361373",
  "primarySolid": "#8548fe",
  "primarySolidHover": "#7640e3",
  "primarySolidActive": "#6837c9",
  "primaryText": "#b9a9fe",
  "primaryTextMuted": "#b9a9fe",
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
  "accentBgSubtle": "#141d0a",
  "accentBg": "#162602",
  "accentBgHover": "#1a2e00",
  "accentBgActive": "#223800",
  "accentSolid": "#a2eb3c",
  "accentSolidHover": "#91d234",
  "accentSolidActive": "#7fba2d",
  "accentText": "#a7e955",
  "accentTextMuted": "#a7e955",
  "warningSolidActiveTone": "#ecbb48",
  "primarySolidHoverTone": "#7640e3",
  "primarySolidActiveTone": "#6837c9",
  "successSolidHoverTone": "#007935",
  "successSolidActiveTone": "#006a2e",
  "dangerSolidHoverTone": "#c22f32",
  "dangerSolidActiveTone": "#ac282b",
  "infoSolidHoverTone": "#007389",
  "infoSolidActiveTone": "#006579",
  "accentSolidHoverTone": "#91d234",
  "accentSolidActiveTone": "#7fba2d",
  "chart1": "#9a79fe",
  "chart2": "#15b993",
  "chart3": "#ee7a06",
  "chart4": "#ce2b84",
  "chart5": "#12aedb",
  "chart6": "#a57809",
  "chart7": "#85e3e8",
  "chart8": "#47ad07",
  "chartScale0": "rgba(255, 255, 255, 0.071)",
  "chartScale1": "#441190",
  "chartScale2": "#5718b5",
  "chartScale3": "#6f2cde",
  "chartScale4": "#9a79fe",
  "chartScale5": "#b9a9fe",
  "chartPositive": "#00883d",
  "chartNegative": "#d93539",
  "chartNeutral": "#6c6a76",
  "chartGrid": "rgba(255, 255, 255, 0.071)",
  "chartTrack": "rgba(255, 255, 255, 0.071)",
  "chart1Muted": "rgba(156, 123, 255, 0.302)",
  "chart2Muted": "rgba(20, 185, 146, 0.302)",
  "chart3Muted": "rgba(238, 123, 7, 0.302)",
  "chart4Muted": "rgba(205, 43, 132, 0.302)",
  "chart5Muted": "rgba(17, 176, 219, 0.302)",
  "chart6Muted": "rgba(166, 119, 10, 0.302)",
  "chart7Muted": "rgba(132, 229, 232, 0.302)",
  "chart8Muted": "rgba(70, 172, 7, 0.302)",
  "chart1Strong": "#a88fff",
  "chart2Strong": "#53c4a3",
  "chart3Strong": "#f39048",
  "chart4Strong": "#d95495",
  "chart5Strong": "#51bbe1",
  "chart6Strong": "#b38c42",
  "chart7Strong": "#9ae8ec",
  "chart8Strong": "#67ba47",
  "primary": "#8548fe",
  "secondary": "#7c7a87",
  "success": "#00883d",
  "warning": "#ca9500",
  "danger": "#d93539",
  "info": "#00819a",
  "accent": "#a2eb3c",
  "neutralSolid": "#7c7a87",
  "neutralSolidHover": "#b7b6c0",
  "neutralBg": "#201f26",
  "neutralText": "#b7b6c0",
  "primaryEmphasis": "#8548fe",
  "successEmphasis": "#00883d",
  "warningEmphasis": "#ca9500",
  "dangerEmphasis": "#d93539",
  "infoEmphasis": "#00819a",
  "accentEmphasis": "#a2eb3c",
  "primaryOnEmphasis": "#ffffff",
  "successOnEmphasis": "#ffffff",
  "warningOnEmphasis": "#000000",
  "dangerOnEmphasis": "#ffffff",
  "infoOnEmphasis": "#ffffff",
  "accentOnEmphasis": "#091003",
  "bgEmphasis": "#ebeaf0",
  "onEmphasis": "#111015",
  "primaryMuted": "#221643",
  "successMuted": "#062513",
  "warningMuted": "#2b1c00",
  "dangerMuted": "#361413",
  "infoMuted": "#00252b",
  "accentMuted": "#162602",
  "primarySubtle": "#221643",
  "successSubtle": "#062513",
  "warningSubtle": "#2b1c00",
  "dangerSubtle": "#361413",
  "infoSubtle": "#00252b",
  "accentSubtle": "#162602",
  "primaryMutedText": "#b9a9fe",
  "successMutedText": "#50cb85",
  "warningMutedText": "#ecbb48",
  "dangerMutedText": "#ff9088",
  "infoMutedText": "#35c5db",
  "accentMutedText": "#a7e955",
  "primaryBorder": "#5718b5",
  "primaryContrast": "#ffffff",
  "borderDefault": "#46454f",
  "overlay": "rgba(0, 0, 0, 0.502)",
  "overlayLight": "rgba(0, 0, 0, 0.2)",
  "overlayStrong": "rgba(0, 0, 0, 0.702)",
  "sky11": "#61befc",
  "emerald11": "#42ce9c",
  "violet11": "#bda1ff"
} as const;

export const colors = {
  "light": {
    "white": "#ffffff",
    "black": "#000000",
    "bg": "#fcfbfd",
    "bgSubtle": "#f7f6fa",
    "bgMuted": "#eeeef3",
    "bgDisabled": "#eeeef3",
    "bgInverse": "#16151e",
    "surfaceContainerLow": "#f7f6fa",
    "surfaceContainer": "#eeeef3",
    "surfaceContainerHigh": "#e6e5ec",
    "surfaceField": "rgba(34, 0, 68, 0.059)",
    "primaryContainer": "#e0daff",
    "onPrimaryContainer": "#2b0064",
    "onSurfaceVariant": "#52515e",
    "surface": "#fcfbfd",
    "surfaceSunken": "#eeeef3",
    "surfaceRaised": "#f7f6fa",
    "surfaceOverlay": "#f7f6fa",
    "surfaceHover": "rgba(34, 0, 68, 0.059)",
    "surfaceActive": "rgba(22, 11, 55, 0.09)",
    "surfaceSelected": "#ebe8fc",
    "surfaceInverse": "#16151e",
    "segmentSelected": "#fcfbfd",
    "scrim": "rgba(0, 0, 0, 0.502)",
    "scrimLight": "rgba(0, 0, 0, 0.2)",
    "scrimStrong": "rgba(0, 0, 0, 0.702)",
    "shadowTintLow": "rgba(0, 0, 0, 0.149)",
    "shadowTint": "rgba(0, 0, 0, 0.302)",
    "shadowTintStrong": "rgba(0, 0, 0, 0.502)",
    "highlightTint": "rgba(255, 255, 255, 0.149)",
    "highlightTintStrong": "rgba(253, 255, 255, 0.502)",
    "text": "#16151e",
    "textMuted": "#52515e",
    "textSubtle": "#52515e",
    "textDisabled": "#7a7888",
    "textPlaceholder": "#52515e",
    "textLink": "#5901be",
    "textLinkHover": "#460099",
    "textLinkVisited": "#2b0064",
    "textInverse": "#fcfbfd",
    "textSelection": "#16151e",
    "onSolid": "#ffffff",
    "icon": "#16151e",
    "iconMuted": "#52515e",
    "iconSubtle": "#52515e",
    "iconDisabled": "#7a7888",
    "iconInverse": "#fcfbfd",
    "iconOnPrimary": "#ffffff",
    "iconOnSuccess": "#ffffff",
    "iconOnWarning": "#000000",
    "iconOnDanger": "#ffffff",
    "iconOnInfo": "#ffffff",
    "iconOnAccent": "#091003",
    "iconPrimary": "#5901be",
    "iconSuccess": "#00642a",
    "iconWarning": "#855b00",
    "iconDanger": "#ce2930",
    "iconInfo": "#00819a",
    "iconAccent": "#42640f",
    "border": "#c1bfcb",
    "borderMuted": "#d1cfda",
    "borderSubtle": "#d1cfda",
    "borderStrong": "#a9a7b5",
    "borderDisabled": "#dcdbe4",
    "borderInteractive": "#7a7888",
    "borderInput": "#c1bfcb",
    "borderInputHover": "#a9a7b5",
    "borderInputFocus": "#7722f2",
    "borderFocus": "#7722f2",
    "divider": "rgba(27, 7, 60, 0.149)",
    "borderPrimary": "#b6a5fe",
    "borderPrimaryStrong": "#7722f2",
    "borderSuccess": "#6ccc91",
    "borderSuccessStrong": "#00883d",
    "borderWarning": "#e2b13d",
    "borderWarningStrong": "#855b00",
    "borderDanger": "#ff8880",
    "borderDangerStrong": "#ce2930",
    "borderInfo": "#4fc2d4",
    "borderInfoStrong": "#00819a",
    "borderAccent": "#92c853",
    "borderAccentStrong": "#42640f",
    "ring": "#7722f2",
    "ringOffset": "#fcfbfd",
    "ringError": "#ce2930",
    "ringSuccess": "#00883d",
    "ringWarning": "#855b00",
    "skeleton": "#eeeef3",
    "skeletonShimmer": "#e6e5ec",
    "hover": "rgba(34, 0, 68, 0.059)",
    "active": "rgba(22, 11, 55, 0.09)",
    "pressed": "rgba(25, 8, 58, 0.122)",
    "disabledOverlay": "rgba(34, 0, 68, 0.059)",
    "selectionBg": "rgba(115, 33, 239, 0.122)",
    "selectionText": "#16151e",
    "onPrimary": "#ffffff",
    "onSuccess": "#ffffff",
    "onWarning": "#000000",
    "onDanger": "#ffffff",
    "onInfo": "#ffffff",
    "onAccent": "#091003",
    "primaryBgSubtle": "#f5f4fe",
    "primaryBg": "#ebe8fc",
    "primaryBgHover": "#e0daff",
    "primaryBgActive": "#d4cdfd",
    "primarySolid": "#7722f2",
    "primarySolidHover": "#6904dc",
    "primarySolidActive": "#5901be",
    "primaryText": "#5901be",
    "primaryTextMuted": "#5901be",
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
    "accentBgSubtle": "#f3f7ef",
    "accentBg": "#e6eee0",
    "accentBgHover": "#d6e6c9",
    "accentBgActive": "#c4deac",
    "accentSolid": "#a2eb3c",
    "accentSolidHover": "#91d234",
    "accentSolidActive": "#7fba2d",
    "accentText": "#42640f",
    "accentTextMuted": "#42640f",
    "warningSolidActiveTone": "#a77700",
    "primarySolidHoverTone": "#6904dc",
    "primarySolidActiveTone": "#5901be",
    "successSolidHoverTone": "#007c35",
    "successSolidActiveTone": "#00642a",
    "dangerSolidHoverTone": "#b91121",
    "dangerSolidActiveTone": "#9e151e",
    "infoSolidHoverTone": "#00768d",
    "infoSolidActiveTone": "#005f72",
    "accentSolidHoverTone": "#91d234",
    "accentSolidActiveTone": "#7fba2d",
    "chart1": "#7722f2",
    "chart2": "#089a89",
    "chart3": "#d15402",
    "chart4": "#ad067e",
    "chart5": "#0c8fcb",
    "chart6": "#bc850a",
    "chart7": "#003b3e",
    "chart8": "#1d8601",
    "chartScale0": "rgba(34, 0, 68, 0.059)",
    "chartScale1": "#d4cdfd",
    "chartScale2": "#b6a5fe",
    "chartScale3": "#a287fd",
    "chartScale4": "#7722f2",
    "chartScale5": "#5901be",
    "chartPositive": "#00883d",
    "chartNegative": "#ce2930",
    "chartNeutral": "#7a7888",
    "chartGrid": "rgba(34, 0, 68, 0.059)",
    "chartTrack": "rgba(34, 0, 68, 0.059)",
    "chart1Muted": "rgba(119, 33, 242, 0.302)",
    "chart2Muted": "rgba(7, 156, 136, 0.302)",
    "chart3Muted": "rgba(209, 83, 3, 0.302)",
    "chart4Muted": "rgba(172, 7, 126, 0.302)",
    "chart5Muted": "rgba(13, 142, 202, 0.302)",
    "chart6Muted": "rgba(189, 132, 10, 0.302)",
    "chart7Muted": "rgba(0, 60, 63, 0.302)",
    "chart8Muted": "rgba(30, 132, 0, 0.302)",
    "chart1Strong": "#5e19c3",
    "chart2Strong": "#057b6d",
    "chart3Strong": "#a84201",
    "chart4Strong": "#8b0364",
    "chart5Strong": "#0872a3",
    "chart6Strong": "#976a06",
    "chart7Strong": "#002e30",
    "chart8Strong": "#156b00",
    "primary": "#7722f2",
    "secondary": "#6c6a79",
    "success": "#00883d",
    "warning": "#cd9400",
    "danger": "#ce2930",
    "info": "#00819a",
    "accent": "#a2eb3c",
    "neutralSolid": "#6c6a79",
    "neutralSolidHover": "#52515e",
    "neutralBg": "#eeeef3",
    "neutralText": "#52515e",
    "primaryEmphasis": "#7722f2",
    "successEmphasis": "#00883d",
    "warningEmphasis": "#cd9400",
    "dangerEmphasis": "#ce2930",
    "infoEmphasis": "#00819a",
    "accentEmphasis": "#a2eb3c",
    "primaryOnEmphasis": "#ffffff",
    "successOnEmphasis": "#ffffff",
    "warningOnEmphasis": "#000000",
    "dangerOnEmphasis": "#ffffff",
    "infoOnEmphasis": "#ffffff",
    "accentOnEmphasis": "#091003",
    "bgEmphasis": "#16151e",
    "onEmphasis": "#fcfbfd",
    "primaryMuted": "#ebe8fc",
    "successMuted": "#e2f1e6",
    "warningMuted": "#f6eedc",
    "dangerMuted": "#fde7e4",
    "infoMuted": "#dbf2f6",
    "accentMuted": "#e6eee0",
    "primarySubtle": "#ebe8fc",
    "successSubtle": "#e2f1e6",
    "warningSubtle": "#f6eedc",
    "dangerSubtle": "#fde7e4",
    "infoSubtle": "#dbf2f6",
    "accentSubtle": "#e6eee0",
    "primaryMutedText": "#5901be",
    "successMutedText": "#00642a",
    "warningMutedText": "#402900",
    "dangerMutedText": "#9e151e",
    "infoMutedText": "#005f72",
    "accentMutedText": "#42640f",
    "primaryBorder": "#b6a5fe",
    "primaryContrast": "#ffffff",
    "borderDefault": "#c1bfcb",
    "overlay": "rgba(0, 0, 0, 0.502)",
    "overlayLight": "rgba(0, 0, 0, 0.2)",
    "overlayStrong": "rgba(0, 0, 0, 0.702)",
    "sky11": "#005b95",
    "emerald11": "#006740",
    "violet11": "#6137ab"
  },
  "dark": colorsDark,
  "dark-oled": {
    ...colorsDark,
    "bg": "#000000",
    "bgSubtle": "#0b0a0f",
    "bgMuted": "#16151b",
    "bgDisabled": "#16151b",
    "bgInverse": "#eeeef3",
    "surfaceContainerLow": "#0b0a0f",
    "surfaceContainer": "#16151b",
    "surfaceContainerHigh": "#201f26",
    "surface": "#000000",
    "surfaceSunken": "#000000",
    "surfaceRaised": "#0b0a0f",
    "surfaceOverlay": "#0b0a0f",
    "surfaceInverse": "#eeeef3",
    "segmentSelected": "#2a2931",
    "text": "#eeeef3",
    "textDisabled": "#6a6975",
    "textInverse": "#000000",
    "textSelection": "#eeeef3",
    "icon": "#eeeef3",
    "iconDisabled": "#6a6975",
    "iconInverse": "#000000",
    "border": "#44424c",
    "borderMuted": "#35343d",
    "borderSubtle": "#35343d",
    "borderStrong": "#575560",
    "borderDisabled": "#2a2931",
    "borderInteractive": "#6a6975",
    "borderInput": "#44424c",
    "borderInputHover": "#575560",
    "ringOffset": "#000000",
    "skeleton": "#16151b",
    "skeletonShimmer": "#201f26",
    "selectionText": "#eeeef3",
    "chartNeutral": "#6a6975",
    "neutralBg": "#16151b",
    "bgEmphasis": "#eeeef3",
    "onEmphasis": "#000000",
    "borderDefault": "#44424c"
  },
} as const;

const palettesDark = {
  "neutral": {
    1: "#111015",
    2: "#18171d",
    3: "#201f26",
    4: "#28272e",
    5: "#2f2e36",
    6: "#393841",
    7: "#46454f",
    8: "#585662",
    9: "#6c6a76",
    10: "#7c7a87",
    11: "#b7b6c0",
    12: "#ebeaf0",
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
    1: "#14121f",
    2: "#1a152d",
    3: "#221643",
    4: "#2c155a",
    5: "#361373",
    6: "#441190",
    7: "#5718b5",
    8: "#6f2cde",
    9: "#8548fe",
    10: "#9a79fe",
    11: "#b9a9fe",
    12: "#e1ddfd",
    "a1": "rgba(128, 64, 255, 0.031)",
    "a2": "rgba(136, 68, 255, 0.059)",
    "a3": "rgba(137, 73, 255, 0.11)",
    "a4": "rgba(131, 75, 255, 0.161)",
    "a5": "rgba(132, 73, 255, 0.22)",
    "a6": "rgba(133, 72, 255, 0.278)",
    "a7": "rgba(133, 72, 255, 0.361)",
    "a8": "rgba(134, 72, 255, 0.471)",
    "a9": "rgba(132, 73, 254, 0.702)",
    "a10": "rgba(133, 72, 254, 0.769)",
    "a11": "rgba(133, 72, 254, 0.859)",
    "a12": "rgba(133, 72, 254, 0.949)"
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
    1: "#11160c",
    2: "#141d0a",
    3: "#162602",
    4: "#1a2e00",
    5: "#223800",
    6: "#2a4500",
    7: "#385802",
    8: "#497104",
    9: "#a2eb3c",
    10: "#b4f663",
    11: "#a7e955",
    12: "#dcfbbf",
    "a1": "rgba(153, 230, 51, 0.039)",
    "a2": "rgba(166, 229, 64, 0.078)",
    "a3": "rgba(163, 234, 57, 0.141)",
    "a4": "rgba(160, 235, 60, 0.2)",
    "a5": "rgba(162, 233, 61, 0.278)",
    "a6": "rgba(161, 236, 61, 0.361)",
    "a7": "rgba(162, 235, 60, 0.451)",
    "a8": "rgba(162, 235, 61, 0.561)",
    "a9": "rgba(163, 235, 60, 0.8)",
    "a10": "rgba(162, 235, 61, 0.859)",
    "a11": "rgba(162, 235, 60, 0.922)",
    "a12": "rgba(162, 235, 60, 0.949)"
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
} as const;

export const palettes = {
  "light": {
    "neutral": {
      1: "#fcfbfd",
      2: "#f7f6fa",
      3: "#eeeef3",
      4: "#e6e5ec",
      5: "#dcdbe4",
      6: "#d1cfda",
      7: "#c1bfcb",
      8: "#a9a7b5",
      9: "#7a7888",
      10: "#6c6a79",
      11: "#52515e",
      12: "#16151e",
      "a1": "rgba(0, 0, 85, 0.012)",
      "a2": "rgba(42, 0, 42, 0.024)",
      "a3": "rgba(34, 0, 68, 0.059)",
      "a4": "rgba(22, 11, 55, 0.09)",
      "a5": "rgba(25, 8, 58, 0.122)",
      "a6": "rgba(27, 7, 60, 0.149)",
      "a7": "rgba(26, 5, 62, 0.192)",
      "a8": "rgba(26, 7, 60, 0.267)",
      "a9": "rgba(0, 0, 0, 0.447)",
      "a10": "rgba(0, 0, 0, 0.486)",
      "a11": "rgba(0, 0, 0, 0.608)",
      "a12": "rgba(0, 0, 0, 0.875)"
    },
    "primary": {
      1: "#faf9ff",
      2: "#f5f4fe",
      3: "#ebe8fc",
      4: "#e0daff",
      5: "#d4cdfd",
      6: "#c6bbfe",
      7: "#b6a5fe",
      8: "#a287fd",
      9: "#7722f2",
      10: "#6904dc",
      11: "#5901be",
      12: "#2b0064",
      "a1": "rgba(102, 51, 255, 0.02)",
      "a2": "rgba(128, 26, 230, 0.039)",
      "a3": "rgba(115, 38, 242, 0.078)",
      "a4": "rgba(115, 33, 239, 0.122)",
      "a5": "rgba(118, 31, 243, 0.161)",
      "a6": "rgba(120, 35, 240, 0.2)",
      "a7": "rgba(120, 35, 243, 0.259)",
      "a8": "rgba(120, 34, 241, 0.349)",
      "a9": "rgba(118, 35, 242, 0.549)",
      "a10": "rgba(119, 34, 242, 0.62)",
      "a11": "rgba(119, 34, 243, 0.729)",
      "a12": "rgba(119, 34, 242, 0.91)"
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
      1: "#f9fbf7",
      2: "#f3f7ef",
      3: "#e6eee0",
      4: "#d6e6c9",
      5: "#c4deac",
      6: "#add583",
      7: "#92c853",
      8: "#76b406",
      9: "#a2eb3c",
      10: "#92da20",
      11: "#42640f",
      12: "#172702",
      "a1": "rgba(159, 223, 64, 0.031)",
      "a2": "rgba(170, 238, 68, 0.059)",
      "a3": "rgba(164, 237, 64, 0.11)",
      "a4": "rgba(162, 236, 62, 0.161)",
      "a5": "rgba(164, 237, 59, 0.22)",
      "a6": "rgba(162, 233, 61, 0.278)",
      "a7": "rgba(161, 236, 61, 0.361)",
      "a8": "rgba(162, 236, 60, 0.471)",
      "a9": "rgba(162, 235, 60, 0.702)",
      "a10": "rgba(163, 235, 60, 0.769)",
      "a11": "rgba(162, 235, 61, 0.859)",
      "a12": "rgba(162, 235, 60, 0.949)"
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
  "dark": palettesDark,
  "dark-oled": {
    ...palettesDark,
    "neutral": {
      ...palettesDark.neutral,
      1: "#000000",
      2: "#0b0a0f",
      3: "#16151b",
      4: "#201f26",
      5: "#2a2931",
      6: "#35343d",
      7: "#44424c",
      8: "#575560",
      9: "#6a6975",
      12: "#eeeef3"
    },
    "primary": {
      ...palettesDark.primary,
      1: "#020104"
    },
    "success": {
      ...palettesDark.success,
      1: "#000201"
    },
    "warning": {
      ...palettesDark.warning,
      1: "#030200"
    },
    "danger": {
      ...palettesDark.danger,
      1: "#040101"
    },
    "info": {
      ...palettesDark.info,
      1: "#000202"
    },
    "accent": {
      ...palettesDark.accent,
      1: "#010200"
    },
  },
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
    "colorPickerSwatch": 0,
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
    "colorPickerSwatch": 4,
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
    "input": 9999,
    "controlAction": 8,
    "button": 9999,
    "buttonGroup": 9999,
    "action": 9999,
    "copyButton": 9999,
    "toggle": 9999,
    "paginationButton": 9999,
    "tabsTrigger": 9999,
    "tabsBoxed": 12,
    "toastAction": 9999,
    "chip": 9999,
    "selectContent": 24,
    "tooltip": 12,
    "command": 24,
    "code": 16,
    "codeInline": 8,
    "colorPicker": 24,
    "colorPickerPanel": 16,
    "colorPickerField": 9999,
    "colorPickerSwatch": 9999,
    "dateField": 9999,
    "dateSegment": 9999,
    "dateTrigger": 9999,
    "dateCell": 9999,
    "dateContent": 24,
    "timePickerSurface": 24,
    "timePickerInner": 9999,
    "bottomNav": 9999,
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
    "navItem": 24,
    "breadcrumbItem": 24,
    "treeItem": 24,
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
    "input": 9999,
    "controlAction": 8,
    "button": 9999,
    "buttonGroup": 9999,
    "action": 9999,
    "copyButton": 9999,
    "toggle": 9999,
    "paginationButton": 9999,
    "tabsTrigger": 9999,
    "tabsBoxed": 12,
    "toastAction": 9999,
    "chip": 9999,
    "selectContent": 24,
    "tooltip": 12,
    "command": 24,
    "code": 16,
    "codeInline": 8,
    "colorPicker": 24,
    "colorPickerPanel": 16,
    "colorPickerField": 9999,
    "colorPickerSwatch": 9999,
    "dateField": 9999,
    "dateSegment": 9999,
    "dateTrigger": 9999,
    "dateCell": 9999,
    "dateContent": 24,
    "timePickerSurface": 24,
    "timePickerInner": 9999,
    "bottomNav": 9999,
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
    "navItem": 24,
    "breadcrumbItem": 24,
    "treeItem": 24,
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
  "2xl": "0px 25px 50px -12px rgba(24, 20, 36, 0.251)",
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
    "omega": 25,
    "zeta": 0.66
  },
  "swell": {
    "omega": 20,
    "zeta": 0.55
  },
  "slide": {
    "omega": 23,
    "zeta": 0.82
  },
  "settle": {
    "omega": 21,
    "zeta": 0.84
  },
  "glide": {
    "omega": 16,
    "zeta": 0.96
  },
  "bud": {
    "omega": 18,
    "zeta": 0.7
  },
  "gel": {
    "omega": 15.708,
    "zeta": 0.58
  },
  "quick": {
    "omega": 42,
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
import { useSettled } from "./settled";
import { EnvironmentContext, directionProps, type Direction, type Environment } from "./theme";

export interface VirtariProviderProps extends Omit<ThemeOptions, "scheme" | "highContrast" | "reduceTransparency"> {
  /** `system` follows the device. */
  theme?: "system" | NonNullable<ThemeOptions["scheme"]>;
  /** Defaults to the device's layout direction. */
  dir?: Direction;
  /** `system` follows the device's Reduce Motion setting. */
  motion?: "system" | "full" | "reduced";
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
export function VirtariProvider({ theme: wanted = "system", dir, motion = "system", radius, surfaceStyle, density, colors, fonts, children }: VirtariProviderProps) {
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

  const made = useMemo<Environment>(() => {
    const options: ThemeOptions = { scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency };
    return { options, theme: createTheme(options), direction, reducedMotion };
  }, [scheme, radius, surfaceStyle, density, colors, fonts, highContrast, reduceTransparency, direction, reducedMotion]);
  const environment = useSettled(made);

  return (
    <GestureHandlerRootView style={styles.fill}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <EnvironmentContext.Provider value={environment}>
          <View
            style={[styles.fill, { direction, backgroundColor: environment.theme.surface.canvas }]}
            {...directionProps(direction)}
          >
            <PortalHost>{children}</PortalHost>
          </View>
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
import { useSettled } from "./settled";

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
  const made = useMemo<Environment>(() => {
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
  const value = useSettled(made);
  return (
    <EnvironmentContext.Provider value={value}>
      <View {...directionProps(value.direction)} style={[{ direction: value.direction }, style]}>{children}</View>
    </EnvironmentContext.Provider>
  );
}

```