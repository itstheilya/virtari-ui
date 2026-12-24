# @virtari-packages/native-color-engine API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Rgb` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `Oklch` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `ThemeName` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `ContrastLevel` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `AccentStrategy` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `ColorScaleRole` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `ColorStep` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `ColorScale` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `NeutralScaleOptions` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `NeutralPalettePreset` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `NeutralRecommendation` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `AccentSuggestion` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `ForegroundChoice` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `VirtariColorTheme` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `NEUTRAL_PALETTE_PRESETS` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `oklchToRgb` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `rgbToOklch` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `parseHex` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `rgbToHex` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `isInSrgbGamut` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `gamutMap` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `formatOklch` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `generateNeutralScale` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `generateColorScale` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `suggestAccents` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `recommendNeutralPalette` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `relativeLuminance` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `contrastRatio` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `chooseForeground` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `meetsContrast` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `GenerateThemeOptions` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `generateVirtariTheme` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `parseOklch` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `themeToJson` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `parseNeutralImport` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/engine.ts`.
- `createBrand` (export) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/index.ts`.
- `Brand` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/index.ts`.
- `CreateBrandOptions` (type) from `@virtari-packages/native-color-engine`; source: `native/packages/native-color-engine/src/index.ts`.

## Source type declarations

Source: `native/packages/native-color-engine/src/brand.ts`

```tsx
export interface CreateBrandOptions {
  /** Hex. Its hue and chroma are kept, its lightness follows the scale, so every role stays readable. */
  primary: string;
  /** Hex. Without it, and without a strategy, the accent roles keep Virtari's own color. */
  accent?: string;
  /** Picks an accent that goes with the primary. */
  accentStrategy?: AccentStrategy;
}
```

Source: `native/packages/native-color-engine/src/brand.ts`

```tsx
export type Brand = Record<ColorScheme, ColorOverrides>;
```

Source: `native/packages/native-color-engine/src/brand.ts`

```tsx
export function createBrand(options: CreateBrandOptions): Brand;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export type Rgb = { r: number; g: number; b: number };
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export type Oklch = { l: number; c: number; h: number };
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export type ThemeName = "light" | "dark";
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export type ContrastLevel = "AA" | "AAA";
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export type AccentStrategy = "complementary" | "analogous" | "triadic" | "split-complementary";
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export type ColorScaleRole = "primary" | "accent";
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export type ColorStep = "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "11" | "12";
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export type ColorScale = Record<ColorStep, string>;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export interface NeutralScaleOptions {
  hue?: number;
  chroma?: number;
  oled?: boolean;
}
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export interface NeutralPalettePreset extends Required<Pick<NeutralScaleOptions, "hue" | "chroma">> {
  id: string;
  label: string;
  description: string;
}
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export interface NeutralRecommendation extends Required<Pick<NeutralScaleOptions, "hue" | "chroma">> {
  relationship: "single-brand" | "analogous" | "balanced" | "opposed";
  description: string;
}
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export interface AccentSuggestion {
  strategy: AccentStrategy;
  label: string;
  color: string;
  hue: number;
}
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export interface ForegroundChoice {
  color: "#000000" | "#FFFFFF";
  ratio: number;
  aa: boolean;
  aaLarge: boolean;
  aaa: boolean;
  aaaLarge: boolean;
}
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export interface VirtariColorTheme {
  schema: "https://design.virtari.com/schemas/color-theme.v1.json";
  name: string;
  generatedAt: string;
  source: { primary: string; accent: string; neutralHue: number; neutralChroma: number };
  themes: Record<ThemeName, {
    neutral: ColorScale;
    primary: ColorScale;
    accent: ColorScale;
    foreground: { primary: ForegroundChoice; accent: ForegroundChoice };
  }>;
}
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function oklchToRgb(color: Oklch): Rgb;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function rgbToOklch(color: Rgb): Oklch;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function parseHex(input: string): Rgb;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function rgbToHex(color: Rgb);
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function isInSrgbGamut(color: Rgb);
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function gamutMap(color: Oklch): Oklch;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function formatOklch(color: Oklch);
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function generateNeutralScale(theme: ThemeName = "light", options: NeutralScaleOptions = {}): ColorScale;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function generateColorScale(seed: string, theme: ThemeName = "light", role: ColorScaleRole = "primary"): ColorScale;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function suggestAccents(primary: string): AccentSuggestion[];
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function recommendNeutralPalette(primary: string, accent?: string): NeutralRecommendation;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function relativeLuminance(color: string | Rgb);
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function contrastRatio(foreground: string | Rgb, background: string | Rgb);
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function chooseForeground(background: string): ForegroundChoice;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function meetsContrast(foreground: string, background: string, level: ContrastLevel = "AA", largeText = false);
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export interface GenerateThemeOptions {
  name?: string;
  primary: string;
  accent?: string;
  accentStrategy?: AccentStrategy;
  neutral?: NeutralScaleOptions;
  neutralScales?: Partial<Record<ThemeName, ColorScale>>;
  neutralAccent?: boolean;
}
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function generateVirtariTheme(options: GenerateThemeOptions): VirtariColorTheme;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function parseOklch(input: string): Oklch;
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function themeToJson(theme: VirtariColorTheme, spacing = 2);
```

Source: `native/packages/native-color-engine/src/engine.ts`

```tsx
export function parseNeutralImport(input: string): Partial<Record<ThemeName, ColorScale>>;
```

## Source files

- `native/packages/native-color-engine/src/brand.ts`
- `native/packages/native-color-engine/src/engine.ts`
- `native/packages/native-color-engine/src/index.ts`
- `native/packages/native-color-engine/package.json`
