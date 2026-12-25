import type { ComponentType } from "react";
import { Platform, processColor, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import type { GlassPiece } from "@virtari-packages/native-tokens";
import { requireNativeView, requireOptionalNativeModule } from "expo";
import Animated, { useAnimatedProps } from "react-native-reanimated";

/** What this device draws: the bending lens (Android 13 and later), a blur (Android 12) or nothing of ours. */
export type AndroidGlassKind = "lens" | "blur" | "none";

export interface AndroidGlassProps {
  piece: GlassPiece | "lens";
  dark: boolean;
  /**
   * What it may cost. Default: live, drawn again whenever what lies behind it changes. `held` is the same glass, which keeps
   * its picture while things move and takes a new one once they rest. `light` is the tint at its own opacity with a shine
   * and a lit rim, and never looks at what lies behind it.
   */
  finish?: "held" | "light";
  /** Corner radius in points. */
  radius: number;
  /** Physical corners in points: top left, top right, bottom right, bottom left. Wins over `radius`. */
  corners?: readonly [number, number, number, number];
  /** The surface color. Only its hue is used: each piece carries its own share of it (`ANDROID_GLASS_COVER`). `light` uses its opacity too. */
  tint: string;
  /** Translucent color of a state, laid into the glass at its own opacity. */
  dye?: string;
  /** A press lets light in where it lands. */
  interactive?: boolean;
  /** The control is held: the light stays until it is let go. Without it a press only flashes. */
  pressed?: boolean;
  /** Lens only: 0 draws nothing, 1 is the full drop. A Reanimated shared value. */
  lift?: { value: number };
  /** Lens only: how large it shows what lies under it. Default 1.12. Below 1 it draws it in, with the page around it. */
  zoom?: number;
  /** Reduced motion: no light under a press. */
  still?: boolean;
  /**
   * Blur of what lies behind, a gaussian deviation in points. Default: `ANDROID_GLASS_FROST` for what opens over the page. A control and a card
   * are clear, and frost themselves while text lies behind them (`ANDROID_GLASS_OVER_TEXT`); a value here turns that off.
   */
  frost?: number;
  style?: StyleProp<ViewStyle>;
}

/*
 * Readable by construction. Clear glass carries little of its own color, so the picture behind it is
 * toned instead, and only where it would hurt: light glass lifts what is darker than a floor towards
 * white, dark glass lowers what is brighter than a ceiling, and everything else passes as it is.
 * GlassShaders.kt (GlassTone, GlassBlur, GlassCover) holds the same numbers; test/androidTone.test.ts
 * fails when they differ, and holds primary ink to 4.5:1 over any backdrop.
 */
export const GLASS_TONE = {
  gamma: 2.2,
  /** Light glass: no point of the picture stays darker than this luminance. */
  lightFloor: 0.33,
  /** Dark glass: no point stays brighter than this. */
  darkCeiling: 0.105,
  /** The curve leaves the picture alone this far from the floor or ceiling, and is smooth between. */
  lightKnee: 0.12,
  darkKnee: 0.05,
  /** Android 12 has no curve: the share of the surface color over the blur. */
  blurLight: 0.62,
  blurDark: 0.74,
} as const;

/** The share of its own color each piece carries, as on the web. */
export const ANDROID_GLASS_COVER = { control: 0.14, card: 0.2, pane: 0.62, notice: 0.7, sheet: 0.74 } as const;

/** Blur of what lies behind a piece that opens over the page, a gaussian deviation in points. */
export const ANDROID_GLASS_FROST = { pane: 12, notice: 14, sheet: 18 } as const;

/**
 * Clear glass over text takes more of its own color and blurs what lies behind, so two texts are never read at
 * once. The lens finds the text in the view tree; text the glass itself carries does not count, and a lens never frosts.
 */
export const ANDROID_GLASS_OVER_TEXT = { control: { cover: 0.55, blur: 5 }, card: { cover: 0.7, blur: 7 } } as const;

type Rgb = readonly [number, number, number];

/** One color of the picture behind the glass (channels 0 to 1) after the tone. The lens's `tone`, line for line. */
export function glassTone(color: Rgb, dark: boolean): [number, number, number] {
  const { gamma } = GLASS_TONE;
  const edge = dark ? GLASS_TONE.darkCeiling : GLASS_TONE.lightFloor;
  const knee = dark ? GLASS_TONE.darkKnee : GLASS_TONE.lightKnee;
  const linear = color.map((c) => Math.max(c, 0) ** gamma);
  const y = 0.2126 * linear[0]! + 0.7152 * linear[1]! + 0.0722 * linear[2]!;
  const d = dark ? edge - y : y - edge;
  // A smooth max(d, 0): the distance kept from the floor or ceiling.
  const s = d >= knee ? d : d <= -knee ? 0 : ((d + knee) * (d + knee)) / (4 * knee);
  const toned = dark ? linear.map((l) => (l * (edge - s)) / Math.max(y, 1e-5)) : linear.map((l) => l + ((1 - l) * (edge + s - y)) / Math.max(1 - y, 1e-5));
  return toned.map((l) => Math.min(Math.max(l, 0), 1) ** (1 / gamma)) as [number, number, number];
}

/** What a piece shows of one color behind it: the tone over its own share of the surface color and a dye. */
export function glassOver(color: Rgb, surface: Rgb, dark: boolean, piece: keyof typeof ANDROID_GLASS_COVER, dye?: readonly [number, number, number, number], overText = false): [number, number, number] {
  const cover = overText && (piece === "control" || piece === "card") ? ANDROID_GLASS_OVER_TEXT[piece].cover : ANDROID_GLASS_COVER[piece];
  const mixed = color.map((c, i) => {
    const tinted = c + (surface[i]! - c) * cover;
    return dye ? tinted + (dye[i]! - tinted) * dye[3] : tinted;
  }) as [number, number, number];
  return glassTone(mixed, dark);
}

/** Android 12: one color behind the glass under the blur's share of the surface color. */
export function glassUnderBlur(color: Rgb, surface: Rgb, dark: boolean): [number, number, number] {
  const cover = dark ? GLASS_TONE.blurDark : GLASS_TONE.blurLight;
  return color.map((c, i) => c + (surface[i]! - c) * cover) as [number, number, number];
}

type NativeProps = ViewProps & {
  piece: AndroidGlassProps["piece"];
  finish?: AndroidGlassProps["finish"];
  dark: boolean;
  radius: number;
  corners?: readonly number[];
  tint: ReturnType<typeof processColor>;
  dye?: ReturnType<typeof processColor>;
  interactive?: boolean;
  pressed?: boolean;
  still?: boolean;
  frost?: number;
  lift?: number;
  zoom?: number;
};

const MODULE = "VirtariLiquidGlass";
// Expo Go, or an app not rebuilt since the package was added, has no such module: nothing of ours is drawn.
const native = Platform.OS === "android" ? requireOptionalNativeModule<{ kind?: string }>(MODULE) : null;

export const androidGlass: AndroidGlassKind = native?.kind === "lens" || native?.kind === "blur" ? native.kind : "none";

/** The native side is built in. It draws `light` glass on every Android, also where `androidGlass` is "none". */
const NativeGlass: ComponentType<NativeProps> | null = native ? requireNativeView<NativeProps>(MODULE) : null;
export const androidLight = NativeGlass !== null;
const AnimatedGlass = NativeGlass && Animated.createAnimatedComponent(NativeGlass);

const HIDDEN = { pointerEvents: "none", accessible: false, importantForAccessibility: "no-hide-descendants", collapsable: false } as const;

function nativeProps({ piece, finish, dark, radius, corners, tint, dye, interactive, pressed, still, frost, zoom, style }: AndroidGlassProps): NativeProps {
  return { ...HIDDEN, piece, finish, dark, radius, corners, tint: processColor(tint), dye: dye ? processColor(dye) : undefined, interactive, pressed, still, frost, zoom, style };
}

function AndroidLens(props: AndroidGlassProps & { lift: { value: number } }) {
  const { lift } = props;
  const animatedProps = useAnimatedProps(() => ({ lift: lift.value }));
  const Glass = AnimatedGlass!;
  return <Glass {...nativeProps(props)} animatedProps={animatedProps} />;
}

/**
 * One piece of glass drawn by the Android lens. It works out what lies behind it from the view tree, so it
 * needs no wrapper around the page. It takes no touches and is hidden from screen readers.
 * Renders nothing where `androidGlass` is "none", except `light` glass, which needs only the native side.
 */
export function AndroidGlassView(props: AndroidGlassProps) {
  if (!NativeGlass || (androidGlass === "none" && props.finish !== "light")) return null;
  if (props.piece === "lens" && props.lift) return <AndroidLens {...props} lift={props.lift} />;
  return <NativeGlass {...nativeProps(props)} />;
}
