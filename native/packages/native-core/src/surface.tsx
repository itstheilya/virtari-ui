import { createContext, useContext, useMemo, type ComponentType, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { createTheme, mergeColors, type MaterialKind, type SurfaceRole } from "@virtari-packages/native-tokens";
import type { ViewRef } from "@virtari-packages/native-utils";
import { EnvironmentContext, useEnvironment } from "./theme";

export interface GlassLayerProps {
  kind: Exclude<MaterialKind, "solid">;
  dark: boolean;
  radius: number;
  /** Translucent fill that keeps text readable over any content. The layer must draw it. */
  tint: string;
  interactive?: boolean;
  style: StyleProp<ViewStyle>;
}
/**
 * Draws the blurred material behind a glass surface. Core has no native
 * dependency for it: `@virtari-packages/native-glass` supplies one. Without a
 * layer the opaque stand-in is drawn, so text always keeps its contrast.
 */
export type GlassLayer = ComponentType<GlassLayerProps>;
export const GlassLayerContext = createContext<GlassLayer | null>(null);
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
  const Glass = useContext(GlassLayerContext);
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
