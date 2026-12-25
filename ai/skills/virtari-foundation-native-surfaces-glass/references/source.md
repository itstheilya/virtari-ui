## native/packages/native-tokens/src/surfaces.ts

```tsx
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

```

## native/packages/native-core/src/surface.tsx

```tsx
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

```

## native/packages/native-core/src/portal.tsx

```tsx
import {
  createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore,
  type ReactNode,
} from "react";
import { StyleSheet, View } from "react-native";
import type { ViewRef } from "@virtari-packages/native-utils";
import { ContentStyleContext } from "./text";
import { EnvironmentContext, directionProps, useEnvironment } from "./theme";

type Entry = { node: ReactNode; layer: number; order: number; modal: boolean };

interface Host {
  set(id: string, node: ReactNode, layer: number, modal: boolean): void;
  remove(id: string): void;
  subscribe(listener: () => void): () => void;
  snapshot(): ReadonlyArray<readonly [string, Entry]>;
  view: { current: ViewRef | null };
}
const HostContext = createContext<Host | null>(null);

function createHost(): Host {
  const entries = new Map<string, Entry>();
  const listeners = new Set<() => void>();
  let order = 0;
  let list: ReadonlyArray<readonly [string, Entry]> = [];
  const publish = () => {
    list = [...entries].sort(([, a], [, b]) => a.layer - b.layer || a.order - b.order);
    listeners.forEach((listener) => listener());
  };
  return {
    set(id, node, layer, modal) {
      entries.set(id, { node, layer, modal, order: entries.get(id)?.order ?? ++order });
      publish();
    },
    remove(id) {
      if (entries.delete(id)) publish();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    snapshot: () => list,
    view: { current: null },
  };
}

function Outlet({ host }: { host: Host }) {
  const entries = useSyncExternalStore(host.subscribe, host.snapshot, host.snapshot);
  const top = entries.findLastIndex(([, entry]) => entry.modal);
  return (
    <View ref={host.view} pointerEvents="box-none" style={StyleSheet.absoluteFill} collapsable={false}>
      {entries.map(([id, entry], index) => (
        <View
          key={id}
          pointerEvents="box-none"
          style={StyleSheet.absoluteFill}
          collapsable={false}
          // Screen readers stay inside the topmost modal layer.
          accessibilityViewIsModal={index === top}
          aria-hidden={index < top || undefined}
          importantForAccessibility={index < top ? "no-hide-descendants" : "auto"}
        >
          {entry.node}
        </View>
      ))}
    </View>
  );
}

function Content({ host, children }: { host: Host; children: ReactNode }) {
  const entries = useSyncExternalStore(host.subscribe, host.snapshot, host.snapshot);
  const covered = entries.some(([, entry]) => entry.modal);
  return (
    <View style={styles.fill} aria-hidden={covered || undefined} importantForAccessibility={covered ? "no-hide-descendants" : "auto"} accessibilityElementsHidden={covered}>
      {children}
    </View>
  );
}

/**
 * Where overlays are drawn: above `children`, in the same window. `VirtariProvider`
 * has one. Add another inside a screen that the system presents by itself, such
 * as a native modal route, so overlays opened there appear on top of it.
 */
export function PortalHost({ children }: { children?: ReactNode }) {
  const [host] = useState(createHost);
  return (
    <HostContext.Provider value={host}>
      <Content host={host}>{children}</Content>
      <Outlet host={host} />
    </HostContext.Provider>
  );
}

export interface PortalProps {
  children: ReactNode;
  /** Stacking order, from `theme.layer`. */
  layer?: number;
  /** Everything beneath is hidden from screen readers while it is mounted. */
  modal?: boolean;
}

/**
 * Draws children in the nearest `PortalHost`. Theme, direction and text style
 * come along. A component must provide its own contexts again inside.
 */
export function Portal({ children, layer = 0, modal = false }: PortalProps) {
  const host = useContext(HostContext);
  const environment = useEnvironment();
  const id = useId();
  const node = useMemo(() => (
    <EnvironmentContext.Provider value={environment}>
      <HostContext.Provider value={host}>
        <ContentStyleContext.Provider value={{}}>
          <View pointerEvents="box-none" {...directionProps(environment.direction)} style={[StyleSheet.absoluteFill, { direction: environment.direction }]}>
            {children}
          </View>
        </ContentStyleContext.Provider>
      </HostContext.Provider>
    </EnvironmentContext.Provider>
  ), [environment, host, children]);
  useEffect(() => { host?.set(id, node, layer, modal); }, [host, id, node, layer, modal]);
  useEffect(() => () => host?.remove(id), [host, id]);
  if (!host && process.env.NODE_ENV !== "production") throw new Error("Virtari overlays need <VirtariProvider> at the root of the app.");
  return null;
}

/** Window position of the host, which overlay coordinates are relative to. */
export function usePortalOrigin() {
  const host = useContext(HostContext);
  const latest = useRef(host);
  latest.current = host;
  return useCallback(() => new Promise<{ x: number; y: number; width: number; height: number }>((resolve) => {
    const view = latest.current?.view.current;
    if (!view) resolve({ x: 0, y: 0, width: 0, height: 0 });
    else view.measureInWindow((x, y, width, height) => resolve({ x, y, width, height }));
  }), []);
}

const styles = StyleSheet.create({ fill: { flex: 1 } });

```

## native/packages/native-surface-bordered/src/index.ts

```tsx
import { pickFor, solidMaterial, surfaceShadows, type SurfaceMode } from "@virtari-packages/native-tokens";

/** Separates by line: one fill for canvas and surfaces, a quiet border on containers and a 3:1 border on fields. */
export const bordered: SurfaceMode = {
  name: "bordered",
  table(scheme, n) {
    const pick = pickFor(scheme);
    return {
      canvas: n[1],
      surface: solidMaterial(n[1], n[6], null),
      navigation: solidMaterial(n[1], n[6], null),
      overlay: solidMaterial(pick(n[1], n[2]), n[6], surfaceShadows(scheme).md),
      field: { fill: n[1], cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
    };
  },
};

```

## native/packages/native-surface-elevated/src/index.ts

```tsx
import { pickFor, solidMaterial, surfaceShadows, type SurfaceMode } from "@virtari-packages/native-tokens";

/** Separates by shadow. In dark a lighter surface and a top light show the height as well, and OLED adds an edge. */
export const elevated: SurfaceMode = {
  name: "elevated",
  table(scheme, n) {
    const pick = pickFor(scheme), shadow = surfaceShadows(scheme);
    const topLight = scheme !== "light" ? "inset 0px 1px 0px 0px rgba(255, 255, 255, 0.06)" : null;
    const oledEdge = scheme === "dark-oled" ? "rgba(255, 255, 255, 0.08)" : null;
    return {
      canvas: pick(n[2], n[1]),
      surface: solidMaterial(pick(n[1], n[3]), oledEdge, shadow.sm, topLight),
      navigation: solidMaterial(pick(n[1], n[3]), oledEdge, shadow.sm, topLight),
      overlay: solidMaterial(pick(n[1], n[4]), oledEdge, shadow.lg, topLight),
      field: { fill: pick(n.a3, n[2]), cue: "line", line: n.a9, lineHover: n.a10, shadow: shadow.xs },
    };
  },
};

```

## native/packages/native-surface-glass/src/index.ts

```tsx
import { pickFor, surfaceShadows, tonalSurfaces, type SurfaceMode } from "@virtari-packages/native-tokens";
import { BlurMaterial } from "./BlurMaterial";
import { seeThrough } from "./seeThrough";

/** Separates by blur: panels, bars and overlays are translucent over the app's own backdrop. Fields stay tonal. */
export const glass: SurfaceMode = {
  name: "glass",
  material: BlurMaterial,
  table(scheme, n, plain) {
    const pick = pickFor(scheme), shadow = surfaceShadows(scheme), tonal = tonalSurfaces(scheme, n);
    return {
      canvas: pick(n[2], n[1]),
      surface: seeThrough(scheme, n, plain, "glass", 0.82, tonal.surface, shadow.md),
      navigation: seeThrough(scheme, n, plain, "glass", 0.82, tonal.navigation, shadow.md),
      overlay: seeThrough(scheme, n, plain, "glass", 0.82, tonal.overlay, shadow.lg),
      field: tonal.field,
    };
  },
};

export { BlurMaterial } from "./BlurMaterial";
export { alpha, seeThrough } from "./seeThrough";

```

## native/packages/native-surface-glass/src/seeThrough.ts

```tsx
import { pickFor, type ColorScheme, type Material, type Neutral } from "@virtari-packages/native-tokens";

/*
 * The opacities passed here are floors, calculated so text keeps 4.5:1 over any
 * backdrop: 82% for muted text, 66% for primary text alone. The web gets by with
 * less on content, because it filters the tone of the backdrop, which no native
 * blur can. test/glass.test.ts holds them.
 */
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** A translucent material over `base`, which stays as its opaque stand-in. `plain` returns the stand-in with a border. */
export function seeThrough(scheme: ColorScheme, n: Neutral, plain: boolean, kind: "glass" | "liquid", opacity: number, base: Material, cast: string): Material {
  if (plain) return { ...base, border: n[6], solidBorder: n[6] };
  const dark = scheme !== "light", pick = pickFor(scheme);
  return {
    kind,
    fill: alpha(pick(n[1], n[2]), opacity),
    solid: base.fill,
    border: kind === "liquid" ? (dark ? "rgba(255, 255, 255, 0.14)" : "rgba(255, 255, 255, 0.5)") : n.a3,
    solidBorder: n[6],
    rim: `inset 0px 1px 0px 0px rgba(255, 255, 255, ${pick(kind === "liquid" ? "0.9" : "0.7", kind === "liquid" ? "0.3" : "0.1")})`,
    shadow: cast,
  };
}

```

## native/packages/native-surface-glass/src/BlurMaterial.tsx

```tsx
import { Platform, StyleSheet, View, type ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import type { GlassLayer, GlassLayerProps } from "@virtari-packages/native-tokens";

/**
 * A blur under the tint that holds the contrast floor. iOS and web blur the
 * backdrop. Android draws a nearly opaque tint, because its blur needs the
 * content wrapped in a target view and costs frames.
 */
export const BlurMaterial: GlassLayer = function BlurMaterial({ kind, dark, tint, style }: GlassLayerProps) {
  if (Platform.OS === "android") {
    const [, r, g, b, a] = tint.match(/(\d+), (\d+), (\d+), ([\d.]+)/) ?? [];
    return <View pointerEvents="none" style={[style, { backgroundColor: r ? `rgba(${r}, ${g}, ${b}, ${Math.max(0.94, Number(a))})` : tint }]} />;
  }
  if (Platform.OS === "web") {
    const blur = { backdropFilter: kind === "liquid" ? "blur(28px) saturate(180%)" : "blur(20px) saturate(160%)", backgroundColor: tint } as ViewStyle;
    return <View pointerEvents="none" style={[style, blur]} />;
  }
  return (
    <View pointerEvents="none" style={style}>
      <BlurView intensity={kind === "liquid" ? 70 : 50} tint={dark ? "dark" : "light"} style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { backgroundColor: tint }]} />
    </View>
  );
};

```

## native/packages/native-surface-liquid-glass/src/index.ts

```tsx
import { pickFor, tonalSurfaces, type ColorScheme, type Material, type SurfaceMode } from "@virtari-packages/native-tokens";
import { alpha, seeThrough } from "@virtari-packages/native-surface-glass";
import { LiquidLens } from "./LiquidLens";
import { LiquidMaterial, hasSystemGlass } from "./LiquidMaterial";

/*
 * The share of the surface color that keeps text, and the 88% ink muted text takes, at 4.5:1 over black, white and any strong color
 * when nothing but this tint stands between the text and the backdrop, with the
 * glow of the rim counted. The material cuts it down where the system or a filter
 * holds the tone. test/contrast.test.ts holds the numbers.
 */
export const LIQUID_FLOOR = { light: 0.56, dark: 0.72 } as const;

/** A soft low shadow under a card, a longer one under a bar, a wide one under what opens over the page. */
export function liquidShadows(scheme: ColorScheme) {
  const dark = scheme !== "light";
  const ink = (a: number) => (dark ? `rgba(0, 0, 0, ${Math.min(1, a * 3).toFixed(2)})` : `rgba(18, 22, 37, ${a})`);
  return {
    surface: `0px 6px 16px -4px ${ink(0.08)}`,
    navigation: `0px 12px 32px -8px ${ink(0.14)}`,
    overlay: `0px 16px 36px 0px ${ink(0.08)}, 0px 26px 56px 0px ${ink(0.08)}`,
  };
}

/** Everything is live glass with a lit rim: cards, bars, overlays, and the controls and fields on the page. Every glass in view is drawn again while the page scrolls. It stays this on every device. */
export const liquidGlass: SurfaceMode = {
  name: "liquid-glass",
  material: LiquidMaterial,
  glassControls: true,
  lens: LiquidLens,
  // Liquid glass is round, as on the web: capsule controls, 24 point boxes of text, 28 point cards.
  radius: {
    button: 9999, buttonGroup: 9999, toggle: 9999, copyButton: 9999, input: 9999, dateField: 9999, segmented: 9999, tabsTrigger: 9999, bottomNav: 9999, navItem: 9999, action: 9999, controlAction: 9999, paginationButton: 9999, toastAction: 9999,
    control: 24, textarea: 24, surface: 24, dataTable: 24, alert: 24, command: 24, selectContent: 24, dateContent: 24, card: 28, checkboxCard: 28, radioCard: 28, dialog: 28, alertDialog: 28, colorPicker: 28, drawer: 28, toast: 28,
  },
  table(scheme, n, plain) {
    const pick = pickFor(scheme), tonal = tonalSurfaces(scheme, n), cast = liquidShadows(scheme);
    const floor = LIQUID_FLOOR[scheme === "light" ? "light" : "dark"];
    // Clear glass has no drawn border, and its rim belongs to the material: the system's glass and the
    // Android lens light their own, the others draw it over the tint, where a rim on `Surface` would be covered.
    const sheet = (base: Material, shadow: string | null): Material => {
      const made = seeThrough(scheme, n, plain, "liquid", floor, base, shadow ?? "");
      return plain ? made : { ...made, border: null, rim: null, shadow };
    };
    // The system's glass casts the short shadow of a card or a bar itself.
    // The wide one of an overlay is ours everywhere.
    const low = (shadow: string) => (hasSystemGlass ? null : shadow);
    return {
      canvas: pick(n[2], n[1]),
      surface: sheet(tonal.surface, low(cast.surface)),
      navigation: sheet(tonal.navigation, low(cast.navigation)),
      overlay: sheet(tonal.overlay, cast.overlay),
      field: plain ? tonal.field : { fill: alpha(pick(n[1], n[2]), 0.82), cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
    };
  },
};

export { BEHIND, LIQUID_OPTICS, LiquidMaterial, hasSystemGlass, liquidRim, physicalCorners } from "./LiquidMaterial";
export { LiquidLens } from "./LiquidLens";
export { glassTint } from "./color";
export { ANDROID_GLASS_FROST, ANDROID_GLASS_OVER_TEXT, AndroidGlassView, androidGlass, androidLight, type AndroidGlassKind, type AndroidGlassProps } from "./AndroidGlass";

```

## native/packages/native-surface-liquid-glass/src/LiquidMaterial.tsx

```tsx
import { I18nManager, Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { BlurView } from "expo-blur";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import type { GlassLayer, GlassLayerProps, GlassPiece } from "@virtari-packages/native-tokens";
import { BlurMaterial } from "@virtari-packages/native-surface-glass";
import { AndroidGlassView, androidGlass } from "./AndroidGlass";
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
} as const;

/** The lit rim: brightest at the top left, less at the lower right, and a faint glow inside. Three inset shadows, drawn once per size. */
export function liquidRim(dark: boolean) {
  const light = LIQUID_OPTICS.rim[dark ? "dark" : "light"], white = (share: number) => `rgba(255, 255, 255, ${Number((light * share).toFixed(3))})`;
  return `inset 1px 1px 0.5px -0.5px ${white(1)}, inset -1px -1px 0.5px -0.5px ${white(0.6)}, inset 0px 0px 8px 0px ${white(0.2)}`;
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
export function physicalCorners(style: StyleProp<ViewStyle>, radius: number): [number, number, number, number] | undefined {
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

/** A bar is glass like a control. */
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

const styles = StyleSheet.create({ open: { overflow: "visible" } });

```

## native/packages/native-surface-crystal-glass/src/index.ts

```tsx
import type { SurfaceMode } from "@virtari-packages/native-tokens";
import { liquidGlass, liquidShadows } from "@virtari-packages/native-surface-liquid-glass";
import { CrystalMaterial } from "./CrystalMaterial";

/**
 * Made to scroll on a phone. Moving selections, bars and overlays are live glass. Controls, fields, tracks and cards hold
 * still: they keep the page they last bent until it rests again (Android 13 and later), or are a tint with a shine and a lit rim.
 * Its shapes, inks, colors and lens are those of `liquidGlass`.
 */
export const crystalGlass: SurfaceMode = {
  ...liquidGlass,
  name: "crystal-glass",
  material: CrystalMaterial,
  table(scheme, n, plain) {
    const table = liquidGlass.table(scheme, n, plain);
    // No system draws a card of crystal glass, so its shadow is ours everywhere.
    return plain ? table : { ...table, surface: { ...table.surface, shadow: liquidShadows(scheme).surface } };
  },
};

export { CRYSTAL_SHINE, CrystalMaterial, crystalRim } from "./CrystalMaterial";

```

## native/packages/native-surface-crystal-glass/src/CrystalMaterial.tsx

```tsx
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

```