import { I18nManager, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import type { GlassLayer, GlassLayerProps, GlassPiece } from "@virtari-packages/native-tokens";
import { BlurMaterial } from "@virtari-packages/native-surface-glass";
import { AndroidGlassView, androidGlass, androidLight } from "./AndroidGlass";
import { glassTint } from "./color";

/** True where the system draws real Liquid Glass (iOS 26 and later). */
export const hasSystemGlass = Platform.OS === "ios" && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/*
 * What each piece is made of, per system. The tint a surface passes in is the floor for a plain
 * alpha blend (iOS before 26). Where something else holds the tone, the tint is re-cut to these.
 */
export const LIQUID_OPTICS = {
  /**
   * Share of the surface color in the system's `regular` glass. Large glass keeps its scheme and Apple
   * holds its tone, so it takes the least. A small control flips with what is behind it, and takes more.
   */
  system: { control: 0.35, card: 0.2, pane: 0.3, notice: 0.36, sheet: 0.4 },
  /** `BlurView` intensity before iOS 26: 100 is a radius of about 30 points. */
  blur: { control: 20, card: 40, pane: 40, notice: 47, sheet: 60 },
  /** The web's backdrop: blur in pixels, saturation, and the tint over the toned backdrop. */
  web: { control: { blur: 6, saturate: 2, tint: 0.14 }, card: { blur: 16, saturate: 1.8, tint: 0.2 }, pane: { blur: 12, saturate: 1.8, tint: 0.62 }, notice: { blur: 14, saturate: 1.8, tint: 0.7 }, sheet: { blur: 18, saturate: 1.8, tint: 0.74 } },
  /** Presses what is behind the glass towards the theme's own lightness (`--_vds-liquid-tone`). */
  tone: { light: "contrast(0.22) brightness(1.7)", dark: "contrast(0.35) brightness(0.3)" },
  /** Rim light (`--_vds-rim-light`). */
  rim: { light: 0.9, dark: 0.38 },
  /** The shine that falls from the top edge of still glass that no lens or system draws. */
  shine: { light: 0.4, dark: 0.08 },
} as const;

/** The lit rim: brightest at the top left, less at the lower right, and a faint glow inside. Three inset shadows, drawn once per size. */
export function liquidRim(dark: boolean) {
  const light = LIQUID_OPTICS.rim[dark ? "dark" : "light"], white = (share: number) => `rgba(255, 255, 255, ${Number((light * share).toFixed(3))})`;
  return `inset 1px 1px 0.5px -0.5px ${white(1)}, inset -1px -1px 0.5px -0.5px ${white(0.6)}, inset 0px 0px 8px 0px ${white(0.2)}`;
}

/** The rim of still glass: the lit rim, and a shine that falls from the top edge. */
export function crystalRim(dark: boolean) {
  return `${liquidRim(dark)}, inset 0px 14px 14px -10px rgba(255, 255, 255, ${LIQUID_OPTICS.shine[dark ? "dark" : "light"]})`;
}

/** Takes no touches and is not read out. */
export const BEHIND = { pointerEvents: "none", "aria-hidden": true, importantForAccessibility: "no-hide-descendants" } as const;

const CORNERS = ["borderRadius", "borderTopStartRadius", "borderTopEndRadius", "borderBottomEndRadius", "borderBottomStartRadius", "borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"] as const;

/** The corner radii of a style alone: what a layer inside a clipped one needs to follow its shape. */
function cornersOf(style: StyleProp<ViewStyle>): ViewStyle {
  const flat: ViewStyle = StyleSheet.flatten(style) ?? {}, corners: Record<string, unknown> = {};
  for (const key of CORNERS) if (flat[key] !== undefined) corners[key] = flat[key];
  return corners;
}

/** Top left, top right, bottom right, bottom left, when the style rounds corners apart. */
function physicalCorners(style: StyleProp<ViewStyle>, radius: number): [number, number, number, number] | undefined {
  const c = cornersOf(style) as Record<(typeof CORNERS)[number], number | undefined>;
  if (CORNERS.slice(1).every((key) => c[key] === undefined)) return undefined;
  const all = c.borderRadius ?? radius, rtl = I18nManager.isRTL;
  const [topStart, topEnd, bottomEnd, bottomStart] = [c.borderTopStartRadius, c.borderTopEndRadius, c.borderBottomEndRadius, c.borderBottomStartRadius];
  return [
    c.borderTopLeftRadius ?? (rtl ? topEnd : topStart) ?? all,
    c.borderTopRightRadius ?? (rtl ? topStart : topEnd) ?? all,
    c.borderBottomRightRadius ?? (rtl ? bottomStart : bottomEnd) ?? all,
    c.borderBottomLeftRadius ?? (rtl ? bottomEnd : bottomStart) ?? all,
  ];
}

/** A bar is glass like a control. Only crystal glass tells them apart. */
const made = (piece: GlassPiece = "card") => (piece === "bar" ? "control" : piece);

/**
 * Clear glass with a lit rim. iOS 26 draws the system's Liquid Glass, earlier iOS a thin blur under
 * the tint, Android the lens of this package (a blur on Android 12, the tint before that), and the
 * web a toned backdrop filter. `dye` is laid into the glass on each of them.
 */
export const LiquidMaterial: GlassLayer = function LiquidMaterial(props: GlassLayerProps) {
  const { dark, radius, tint, dye, interactive, style } = props;

  const piece = made(props.piece);
  if (Platform.OS === "android") {
    if (androidGlass === "none") return <BlurMaterial {...props} tint={glassTint(tint, null, dye)} />;
    return <AndroidGlassView piece={piece} dark={dark} radius={radius} corners={physicalCorners(style, radius)} tint={tint} dye={dye} interactive={interactive} style={style} />;
  }

  if (Platform.OS === "web") {
    const { blur, saturate, tint: share } = LIQUID_OPTICS.web[piece];
    const backdrop = { backdropFilter: `blur(${blur}px) saturate(${saturate}) ${LIQUID_OPTICS.tone[dark ? "dark" : "light"]}` } as ViewStyle;
    return <View {...BEHIND} style={[style, backdrop, { backgroundColor: glassTint(tint, share, dye), boxShadow: liquidRim(dark) }]} />;
  }

  if (hasSystemGlass) {
    return (
      <GlassView
        {...BEHIND}
        // Never `clear` under text: only `regular` adapts its tone to what is behind it.
        glassEffectStyle="regular"
        colorScheme={dark ? "dark" : "light"}
        tintColor={glassTint(tint, LIQUID_OPTICS.system[piece], dye)}
        isInteractive={interactive}
        // The glass rounds itself from the radii. A clip on top would cut its rim and shadow.
        style={[style, styles.open]}
      />
    );
  }

  return (
    <View {...BEHIND} style={style}>
      <BlurView intensity={LIQUID_OPTICS.blur[piece]} tint={dark ? "systemUltraThinMaterialDark" : "systemUltraThinMaterialLight"} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, cornersOf(style), { backgroundColor: glassTint(tint, null, dye), boxShadow: liquidRim(dark) }]} />
    </View>
  );
};

/**
 * The tint, a shine and the rim, and nothing live: no blur, no lens, no look at what lies behind. The tint of a surface
 * holds the contrast floor alone (`LIQUID_FLOOR`), so text on it is as readable as on live glass.
 */
function LightGlass({ piece, dark, radius, tint, dye, style }: GlassLayerProps) {
  const fill = glassTint(tint, null, dye);
  if (Platform.OS === "android" && androidLight) return <AndroidGlassView finish="light" piece={made(piece)} dark={dark} radius={radius} corners={physicalCorners(style, radius)} tint={fill} style={style} />;
  return <View {...BEHIND} style={[style, { backgroundColor: fill, boxShadow: crystalRim(dark) }]} />;
}

/**
 * Glass a phone can scroll. Bars, what opens over the page and the drop of a moving selection (`LiquidLens`) are the
 * glass of `LiquidMaterial`: there are few of them at a time. What scrolls with the page (controls, fields, tracks, cards) is
 * real glass that holds still on Android 13 and later: it bends the page as it was when it last rested. Elsewhere
 * nothing can hold a picture, and it is light glass.
 */
export const CrystalMaterial: GlassLayer = function CrystalMaterial(props: GlassLayerProps) {
  const { piece = "card", dark, radius, tint, dye, interactive, style } = props;
  if (piece !== "control" && piece !== "card") return <LiquidMaterial {...props} />;
  if (Platform.OS === "android" && androidGlass === "lens") return <AndroidGlassView finish="held" piece={piece} dark={dark} radius={radius} corners={physicalCorners(style, radius)} tint={tint} dye={dye} interactive={interactive} style={style} />;
  return <LightGlass {...props} />;
};

const styles = StyleSheet.create({ open: { overflow: "visible" } });
