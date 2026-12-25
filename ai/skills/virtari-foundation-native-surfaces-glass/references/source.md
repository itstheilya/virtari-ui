## native/packages/native-tokens/src/surfaces.ts

```tsx
import type { ComponentType } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import type { ColorScheme, SurfaceStyle } from "./createTheme";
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

export interface GlassLayerProps {
  kind: Exclude<MaterialKind, "solid">;
  dark: boolean;
  radius: number;
  /** Translucent fill that keeps text readable over any content. The layer must draw it. */
  tint: string;
  interactive?: boolean;
  style: StyleProp<ViewStyle>;
}
/** Draws the blurred material behind a glass surface. A glass mode brings its own. */
export type GlassLayer = ComponentType<GlassLayerProps>;

/** One surface mode: what `surfaceStyle` takes. Tonal is `tonal`; the others come from `native-surface-<mode>`. */
export interface SurfaceMode {
  /** What `theme.surfaceStyle` reports. */
  readonly name: SurfaceStyle;
  /** The surface table for a scheme and its neutral ramp. `plain` asks for opaque values: Reduce Transparency or high contrast is on. */
  table(scheme: ColorScheme, neutral: Neutral, plain: boolean): SurfaceTable;
  /** What draws the blur of a glass mode. `Surface` paints the opaque stand-in where there is none. */
  readonly material?: GlassLayer;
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
    canvas: n[1],
    surface: solidMaterial(n[2], null, null),
    navigation: solidMaterial(pick(n[3], n[2]), null, null),
    overlay: solidMaterial(pick(n[1], n[4]), null, surfaceShadows(scheme).lg),
    field: { fill: n.a3, cue: "line", line: n.a9, lineHover: n.a10, shadow: null },
  };
}

/** Separates by lightness. The default when `surfaceStyle` is not given. */
export const tonal: SurfaceMode = { name: "tonal", table: tonalSurfaces };

```

## native/packages/native-core/src/surface.tsx

```tsx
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
      field: { fill: pick(n[1], n[2]), cue: "line", line: n.a9, lineHover: n.a10, shadow: shadow.xs },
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
import { pickFor, surfaceShadows, tonalSurfaces, type SurfaceMode } from "@virtari-packages/native-tokens";
import { alpha, seeThrough } from "@virtari-packages/native-surface-glass";
import { LiquidMaterial } from "./LiquidMaterial";

/** Blur with a bright rim: thick glass on content and fields, thin glass on the bars and overlays that float. */
export const liquidGlass: SurfaceMode = {
  name: "liquid-glass",
  material: LiquidMaterial,
  table(scheme, n, plain) {
    const pick = pickFor(scheme), shadow = surfaceShadows(scheme), tonal = tonalSurfaces(scheme, n);
    return {
      canvas: pick(n[2], n[1]),
      // Content is blurred glass with the liquid edge. The thin material is for what floats above it.
      surface: plain ? seeThrough(scheme, n, plain, "glass", 0.82, tonal.surface, shadow.md) : { ...seeThrough(scheme, n, plain, "liquid", 0.82, tonal.surface, shadow.md), kind: "glass" },
      // Thin, so `Surface` allows only primary ink on it.
      navigation: seeThrough(scheme, n, plain, "liquid", 0.66, tonal.navigation, shadow.lg),
      overlay: seeThrough(scheme, n, plain, "liquid", 0.66, tonal.overlay, shadow.xl),
      field: plain ? tonal.field : { fill: alpha(pick(n[1], n[2]), 0.82), cue: "border", line: n.a9, lineHover: n.a10, shadow: null },
    };
  },
};

export { LiquidMaterial, hasSystemGlass } from "./LiquidMaterial";

```

## native/packages/native-surface-liquid-glass/src/LiquidMaterial.tsx

```tsx
import { Platform } from "react-native";
import { GlassView, isGlassEffectAPIAvailable, isLiquidGlassAvailable } from "expo-glass-effect";
import type { GlassLayer, GlassLayerProps } from "@virtari-packages/native-tokens";
import { BlurMaterial } from "@virtari-packages/native-surface-glass";

/** True where the system draws real Liquid Glass (iOS 26 and later). */
export const hasSystemGlass = Platform.OS === "ios" && isLiquidGlassAvailable() && isGlassEffectAPIAvailable();

/** The system's Liquid Glass, tinted to the contrast floor. Where the system has none, the blur of the glass mode. */
export const LiquidMaterial: GlassLayer = function LiquidMaterial(props: GlassLayerProps) {
  if (!hasSystemGlass) return <BlurMaterial {...props} />;
  return (
    <GlassView
      pointerEvents="none"
      glassEffectStyle="regular"
      colorScheme={props.dark ? "dark" : "light"}
      tintColor={props.tint}
      isInteractive={props.interactive}
      style={props.style}
    />
  );
};

```