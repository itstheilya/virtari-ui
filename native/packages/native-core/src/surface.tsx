import { createContext, useContext, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type ViewProps, type ViewStyle } from "react-native";
import { createTheme, mergeColors, type GlassPiece, type SurfaceRole, type Theme } from "@virtari-packages/native-tokens";
import { withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { EnvironmentContext, useEnvironment, type Environment } from "./theme";

/** Glass is never blurred inside glass. */
const InsideGlassContext = createContext(false);

export interface SurfaceProps extends Omit<ViewProps, "role" | "ref"> {
  /** Which row of the theme's surface table it takes. */
  role?: SurfaceRole;
  /** All four corners, or `[topStart, topEnd, bottomEnd, bottomStart]`. */
  radius?: number | readonly [number, number, number, number];
  /** Drops the shadow, for a surface that touches the screen edge. */
  flat?: boolean;
  /** For a square bar that runs into the edges of the screen: no outline and no lit rim. Draw a line on the side of the page yourself. */
  flush?: boolean;
  /** Lets the system glass react to touch, where it can. */
  interactive?: boolean;
  /** Which piece of glass it is, in a mode that tells them apart. Default: from `role`, where navigation is a `bar` and an overlay a `pane`. */
  piece?: GlassPiece;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export const cornerStyle = (radius: NonNullable<SurfaceProps["radius"]>): ViewStyle => typeof radius === "number"
  ? { borderRadius: radius }
  : { borderTopStartRadius: radius[0], borderTopEndRadius: radius[1], borderBottomEndRadius: radius[2], borderBottomStartRadius: radius[3] };

/** Muted ink on liquid glass: near enough to the text color to keep 4.5:1 over any backdrop. The glass modes' contrast tests hold it. */
export const GLASS_MUTED_INK = 0.88;
const HEX = /^#[\da-f]{6}$/i;

/** The glass of a flush surface is this much larger on each side, so its lit rim and its bend fall outside the clip. */
const BLEED = 20;
const styles = StyleSheet.create({
  clip: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  bleed: { position: "absolute", top: -BLEED, bottom: -BLEED, left: -BLEED, right: -BLEED, overflow: "hidden" },
});

/** One inked theme per environment, however many controls and surfaces ask for it. */
const inked = new WeakMap<Environment, Environment>();

/** On liquid glass every muted role moves close to the text color. Hierarchy there comes from size and weight. */
function useInk(environment: Environment, on: boolean): Environment {
  if (!on) return environment;
  let made = inked.get(environment);
  if (!made) {
    const { text } = environment.theme.color;
    const muted = HEX.test(text) ? `${text}${Math.round(GLASS_MUTED_INK * 255).toString(16)}` : text;
    const options = { ...environment.options, colors: mergeColors(environment.options.colors, { textMuted: muted, textSubtle: muted, textPlaceholder: muted, iconMuted: muted, iconSubtle: muted }) };
    made = { ...environment, options, theme: createTheme(options) };
    inked.set(environment, made);
  }
  return made;
}

/** A panel, bar or overlay that follows the theme's surface style. */
export function Surface({ role = "surface", radius = 0, flat = false, flush = false, interactive, piece = role === "surface" ? "card" : role === "navigation" ? "bar" : "pane", style, children, ref, ...props }: SurfaceProps) {
  const environment = useEnvironment();
  const { theme } = environment;
  // The mode brings what draws its blur. A mode without one, and tonal, are painted solid.
  const Glass = environment.options.surfaceStyle?.material ?? null;
  const nested = useContext(InsideGlassContext);
  const material = theme.surface[role];
  const glass = material.kind !== "solid" && Glass !== null && !nested;
  const border = flush ? null : glass || material.kind === "solid" ? material.border : material.solidBorder;
  const shadow = [!flush && (glass || material.kind === "solid") ? material.rim : null, flat ? null : material.shadow].filter(Boolean).join(", ");
  const corners = cornerStyle(radius);

  const inked = useInk(environment, glass && material.kind === "liquid");
  const layer = glass && material.kind !== "solid" ? (
    <Glass
      kind={material.kind}
      piece={piece}
      dark={theme.isDark}
      radius={typeof radius === "number" ? radius : Math.max(...radius)}
      tint={material.fill}
      interactive={interactive}
      style={flush ? styles.bleed : [StyleSheet.absoluteFill, corners, { overflow: "hidden" }]}
    />
  ) : null;

  return (
    <View
      {...props}
      ref={ref}
      style={[
        corners,
        { backgroundColor: glass ? "transparent" : material.kind === "solid" ? material.fill : material.solid },
        border ? { borderWidth: 1, borderColor: border } : null,
        shadow ? { boxShadow: shadow } : null,
        style,
      ]}
    >
      {flush && layer ? <View pointerEvents="none" style={styles.clip}>{layer}</View> : layer}
      <EnvironmentContext.Provider value={inked}>
        <InsideGlassContext.Provider value={nested || glass}>{children}</InsideGlassContext.Provider>
      </EnvironmentContext.Provider>
    </View>
  );
}

/** Whether this control is drawn as glass: the mode has glass controls, and it does not already lie on glass. */
export function useControlGlass() {
  const { options, theme } = useEnvironment();
  const nested = useContext(InsideGlassContext);
  const mode = options.surfaceStyle;
  return !nested && Boolean(mode?.glassControls && mode.material) && theme.surface.navigation.kind !== "solid";
}

/** Whether the mode draws controls as glass, on a page or inside glass. A selection that stands alone is then filled with the primary color. */
export function useGlassMode() {
  const { options, theme } = useEnvironment();
  const mode = options.surfaceStyle;
  return Boolean(mode?.glassControls && mode.material) && theme.surface.navigation.kind !== "solid";
}

/** How strongly the grey of a track is laid into its glass in a light theme, so a white selection stands out from it. */
export const GLASS_TRACK_DYE = 0.45;

/**
 * The selection at rest on a track or a bar of glass: a raised, nearly opaque fill lighter than the track, never a second glass.
 * `ink` is its label and `accentInk` the label of the current place in a bar. `quietInk` is every other label, and `track` the dye of the glass.
 */
export function glassSelection({ color, isDark, palette }: Theme) {
  const quietInk = withAlpha(color.text, GLASS_MUTED_INK);
  if (!isDark) {
    return {
      fill: "rgba(255, 255, 255, 0.94)", ink: color.text, accentInk: color.primaryText, quietInk, track: withAlpha(palette.neutral[8], GLASS_TRACK_DYE),
      shadow: "0px 0px 0px 0.5px rgba(30, 20, 70, 0.12), 0px 1px 2px 0px rgba(30, 20, 70, 0.16), 0px 3px 8px -2px rgba(30, 20, 70, 0.22)",
    };
  }
  // The text color of a dark theme is a little under 4.5:1 on this fill, white is over it.
  return {
    fill: "rgba(112, 111, 122, 0.88)", ink: color.white, accentInk: tinted(color.primaryText), quietInk, track: undefined,
    shadow: "inset 0px 0.5px 0px 0px rgba(255, 255, 255, 0.3), 0px 1px 3px 0px rgba(0, 0, 0, 0.5)",
  };
}

/** White with 12 % of a color in it. */
function tinted(color: string) {
  const parts = withAlpha(color, 1).match(/[\d.]+/g);
  return parts && parts.length > 2 ? `rgb(${parts.slice(0, 3).map((part) => Math.round(255 - (255 - Number(part)) * 0.12)).join(", ")})` : color;
}

export interface ControlGlassProps {
  radius: number;
  /** Translucent color of a state, laid into the glass. */
  dye?: string;
  interactive?: boolean;
}

/**
 * The glass under a control. Make it the first child, and leave the control's own background transparent
 * while `useControlGlass()` is true. Draws nothing otherwise. What is written on it takes its colors from `useGlassTheme`
 * or lies inside `GlassInk`.
 */
export function ControlGlass({ radius, dye, interactive = false }: ControlGlassProps) {
  const { options, theme } = useEnvironment();
  const glass = useControlGlass();
  const Glass = options.surfaceStyle?.material;
  const { kind, fill } = theme.surface.navigation;
  if (!glass || !Glass || kind === "solid") return null;
  return <Glass kind={kind} piece="control" dark={theme.isDark} radius={radius} tint={fill} dye={dye} interactive={interactive} style={[StyleSheet.absoluteFill, { borderRadius: radius, overflow: "hidden" }]} />;
}

/** The mode's lens for a travelling selection, or null. Works on glass too: a lens lies above its track. */
export function useGlassLens() {
  const { options, theme } = useEnvironment();
  return theme.surface.navigation.kind === "solid" ? null : options.surfaceStyle?.lens ?? null;
}

/** The theme for what is written on a control: with `on`, muted inks and icons are readable on glass. */
export const useGlassTheme = (on: boolean): Theme => useInk(useEnvironment(), on).theme;

/** The same for children that read the theme themselves. */
export function GlassInk({ on, children }: { on: boolean; children?: ReactNode }) {
  return <EnvironmentContext.Provider value={useInk(useEnvironment(), on)}>{children}</EnvironmentContext.Provider>;
}
