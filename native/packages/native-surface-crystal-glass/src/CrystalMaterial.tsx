import { Platform, View } from "react-native";
import type { GlassLayer, GlassLayerProps } from "@virtari-packages/native-tokens";
import { AndroidGlassView, BEHIND, LiquidMaterial, androidGlass, androidLight, glassTint, liquidRim, physicalCorners } from "@virtari-packages/native-surface-liquid-glass";

/** The shine that falls from the top edge of glass that no lens or system draws. */
export const CRYSTAL_SHINE = { light: 0.4, dark: 0.08 } as const;

/** The rim of still glass: the lit rim, and a shine that falls from the top edge. */
export function crystalRim(dark: boolean) {
  return `${liquidRim(dark)}, inset 0px 14px 14px -10px rgba(255, 255, 255, ${CRYSTAL_SHINE[dark ? "dark" : "light"]})`;
}

/**
 * The tint, a shine and the rim, and nothing live: no blur, no lens, no look at what lies behind. The tint of a surface
 * holds the contrast floor alone (`LIQUID_FLOOR`), so text on it is as readable as on live glass.
 */
function LightGlass({ piece, dark, radius, tint, dye, style }: GlassLayerProps & { piece: "control" | "card" }) {
  const fill = glassTint(tint, null, dye);
  if (Platform.OS === "android" && androidLight) return <AndroidGlassView finish="light" piece={piece} dark={dark} radius={radius} corners={physicalCorners(style, radius)} tint={fill} style={style} />;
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
  return <LightGlass {...props} piece={piece} />;
};
