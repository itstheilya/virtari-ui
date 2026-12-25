import { createContext, useContext, useMemo, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type ViewProps, type ViewStyle } from "react-native";
import { createTheme, mergeColors, type SurfaceRole } from "@virtari-packages/native-tokens";
import type { ViewRef } from "@virtari-packages/native-utils";
import { EnvironmentContext, useEnvironment } from "./theme";

/** Glass is never blurred inside glass. */
const InsideGlassContext = createContext(false);

export interface SurfaceProps extends Omit<ViewProps, "role" | "ref"> {
  /** Which row of the theme's surface table it takes. */
  role?: SurfaceRole;
  /** All four corners, or `[topStart, topEnd, bottomEnd, bottomStart]`. */
  radius?: number | readonly [number, number, number, number];
  /** Drops the shadow, for a surface that touches the screen edge. */
  flat?: boolean;
  /** Lets the system glass react to touch, where it can. */
  interactive?: boolean;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export const cornerStyle = (radius: NonNullable<SurfaceProps["radius"]>): ViewStyle => typeof radius === "number"
  ? { borderRadius: radius }
  : { borderTopStartRadius: radius[0], borderTopEndRadius: radius[1], borderBottomEndRadius: radius[2], borderBottomStartRadius: radius[3] };

/** A panel, bar or overlay that follows the theme's surface style. */
export function Surface({ role = "surface", radius = 0, flat = false, interactive, style, children, ref, ...props }: SurfaceProps) {
  const environment = useEnvironment();
  const { theme } = environment;
  // The mode brings what draws its blur. A mode without one, and tonal, are painted solid.
  const Glass = environment.options.surfaceStyle?.material ?? null;
  const nested = useContext(InsideGlassContext);
  const material = theme.surface[role];
  const glass = material.kind !== "solid" && Glass !== null && !nested;
  const border = glass || material.kind === "solid" ? material.border : material.solidBorder;
  const shadow = [glass || material.kind === "solid" ? material.rim : null, flat ? null : material.shadow].filter(Boolean).join(", ");
  const corners = cornerStyle(radius);

  // Only primary ink keeps 4.5:1 on liquid glass. Hierarchy there comes from size and weight.
  const inked = useMemo(() => {
    if (!glass || material.kind !== "liquid") return environment;
    const { text } = theme.color;
    const options = { ...environment.options, colors: mergeColors(environment.options.colors, { textMuted: text, textSubtle: text, textPlaceholder: text, iconMuted: text, iconSubtle: text }) };
    return { ...environment, options, theme: createTheme(options) };
  }, [environment, glass, material.kind, theme.color]);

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
      {glass && material.kind !== "solid" ? (
        <Glass
          kind={material.kind}
          piece={role === "surface" ? "card" : role === "navigation" ? "control" : "pane"}
          dark={theme.isDark}
          radius={typeof radius === "number" ? radius : Math.max(...radius)}
          tint={material.fill}
          interactive={interactive}
          style={[StyleSheet.absoluteFill, corners, { overflow: "hidden" }]}
        />
      ) : null}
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

export interface ControlGlassProps {
  radius: number;
  /** Translucent color of a state, laid into the glass. */
  dye?: string;
  interactive?: boolean;
}

/**
 * The glass under a control. Make it the first child, and leave the control's own background transparent
 * while `useControlGlass()` is true. Draws nothing otherwise. Only primary ink is readable on it.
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
