# @virtari-packages/native-tokens API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `ColorScheme` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `RadiusMode` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `SurfaceStyle` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `Density` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `Intent` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `ControlSize` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `TextSize` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `FontWeight` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `ColorName` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `ThemeColors` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `Palettes` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `RadiusName` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `SpringName` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `FontFamily` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `ColorOverrides` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `SchemeColorOverrides` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `ThemeOptions` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `TypeStyle` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `Theme` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `colorsFor` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `mergeColors` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `createTheme` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/createTheme.ts`.
- `pickFor` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `solidMaterial` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `surfaceShadows` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `tonal` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `tonalSurfaces` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `FieldMaterial` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `GlassLayer` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `GlassLayerProps` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `GlassLens` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `GlassLensProps` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `GlassPiece` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `Material` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `MaterialKind` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `Neutral` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `SurfaceMode` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `SurfaceRole` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `SurfaceTable` (type) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `breakpoints` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `durations` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `easings` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `springLaws` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/index.ts`.
- `innerRadius` (export) from `@virtari-packages/native-tokens`; source: `native/packages/native-tokens/src/innerRadius.ts`.

## Source type declarations

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type ColorScheme = "light" | "dark" | "dark-oled";
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type RadiusMode = "sharp" | "soft" | "round" | "pill";
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type SurfaceStyle = "tonal" | "bordered" | "elevated" | "glass" | "liquid-glass" | "crystal-glass";
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type Density = "touch" | "compact";
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type Intent = "primary" | "success" | "warning" | "danger" | "info" | "accent";
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type ControlSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl" | "3xl";
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type TextSize = keyof typeof fontSizes;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type FontWeight = keyof typeof fontWeights;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type ColorName = keyof typeof colors.light;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type ThemeColors = Readonly<Record<ColorName, string>>;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type Palettes = Widen<typeof palettes.light>;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type RadiusName = keyof typeof radii.soft;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type SpringName = keyof typeof springLaws;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type FontFamily = string | Partial<Record<FontWeight, string>>;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type ColorOverrides = Partial<Record<ColorName, string>>;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export type SchemeColorOverrides = Partial<Record<ColorScheme, ColorOverrides>>;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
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
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export interface TypeStyle {
  fontFamily?: string;
  fontWeight: "400" | "500" | "600" | "700";
  fontSize: number;
  lineHeight: number;
}
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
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
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export function colorsFor(colors: ThemeOptions["colors"], scheme: ColorScheme): ColorOverrides;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export function mergeColors(under: ThemeOptions["colors"], over: ThemeOptions["colors"]): SchemeColorOverrides;
```

Source: `native/packages/native-tokens/src/createTheme.ts`

```tsx
export function createTheme(options: ThemeOptions = {}): Theme;
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export type Neutral = { readonly [K in keyof typeof palettes.light.neutral]: string };
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export type SurfaceRole = "surface" | "navigation" | "overlay";
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export type MaterialKind = "solid" | "glass" | "liquid";
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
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
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export interface FieldMaterial {
  fill: string;
  /** A line under the field, or a full border. It is the 3:1 cue that this is a field. */
  cue: "line" | "border";
  line: string;
  lineHover: string;
  shadow: string | null;
}
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export interface SurfaceTable {
  canvas: string;
  surface: Material;
  navigation: Material;
  overlay: Material;
  field: FieldMaterial;
}
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export type GlassPiece = "control" | "bar" | "card" | "pane" | "notice" | "sheet";
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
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
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export type GlassLayer = ComponentType<GlassLayerProps>;
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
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
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export type GlassLens = ComponentType<GlassLensProps>;
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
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
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export function surfaceShadows(scheme: ColorScheme);
```

Source: `native/packages/native-tokens/src/surfaces.ts`

```tsx
export function tonalSurfaces(scheme: ColorScheme, n: Neutral): SurfaceTable;
```

## Source files

- `native/packages/native-tokens/src/createTheme.ts`
- `native/packages/native-tokens/src/generated.ts`
- `native/packages/native-tokens/src/index.ts`
- `native/packages/native-tokens/src/innerRadius.ts`
- `native/packages/native-tokens/src/surfaces.ts`
- `native/packages/native-tokens/package.json`
