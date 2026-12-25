# @virtari-packages/native-surface-liquid-glass API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `LIQUID_FLOOR` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `liquidShadows` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `liquidGlass` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `BEHIND` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `LIQUID_OPTICS` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `LiquidMaterial` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `hasSystemGlass` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `liquidRim` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `physicalCorners` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `LiquidLens` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `glassTint` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `ANDROID_GLASS_FROST` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `ANDROID_GLASS_OVER_TEXT` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `AndroidGlassView` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `androidGlass` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `androidLight` (export) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `AndroidGlassKind` (type) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.
- `AndroidGlassProps` (type) from `@virtari-packages/native-surface-liquid-glass`; source: `native/packages/native-surface-liquid-glass/src/index.ts`.

## Source type declarations

Source: `native/packages/native-surface-liquid-glass/src/AndroidGlass.tsx`

```tsx
export type AndroidGlassKind = "lens" | "blur" | "none";
```

Source: `native/packages/native-surface-liquid-glass/src/AndroidGlass.tsx`

```tsx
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
```

Source: `native/packages/native-surface-liquid-glass/src/AndroidGlass.tsx`

```tsx
export function glassTone(color: Rgb, dark: boolean): [number, number, number];
```

Source: `native/packages/native-surface-liquid-glass/src/AndroidGlass.tsx`

```tsx
export function glassOver(color: Rgb, surface: Rgb, dark: boolean, piece: keyof typeof ANDROID_GLASS_COVER, dye?: readonly [number, number, number, number], overText = false): [number, number, number];
```

Source: `native/packages/native-surface-liquid-glass/src/AndroidGlass.tsx`

```tsx
export function glassUnderBlur(color: Rgb, surface: Rgb, dark: boolean): [number, number, number];
```

Source: `native/packages/native-surface-liquid-glass/src/AndroidGlass.tsx`

```tsx
export function AndroidGlassView(props: AndroidGlassProps);
```

Source: `native/packages/native-surface-liquid-glass/src/color.ts`

```tsx
export function parseColor(color: string): Rgba | null;
```

Source: `native/packages/native-surface-liquid-glass/src/color.ts`

```tsx
export function glassTint(tint: string, opacity: number | null, dye?: string): string;
```

Source: `native/packages/native-surface-liquid-glass/src/index.ts`

```tsx
export function liquidShadows(scheme: ColorScheme);
```

Source: `native/packages/native-surface-liquid-glass/src/LiquidMaterial.tsx`

```tsx
export function liquidRim(dark: boolean);
```

Source: `native/packages/native-surface-liquid-glass/src/LiquidMaterial.tsx`

```tsx
export function physicalCorners(style: StyleProp<ViewStyle>, radius: number): [number, number, number, number] | undefined;
```

## Source files

- `native/packages/native-surface-liquid-glass/src/AndroidGlass.tsx`
- `native/packages/native-surface-liquid-glass/src/color.ts`
- `native/packages/native-surface-liquid-glass/src/index.ts`
- `native/packages/native-surface-liquid-glass/src/LiquidLens.tsx`
- `native/packages/native-surface-liquid-glass/src/LiquidMaterial.tsx`
- `native/packages/native-surface-liquid-glass/package.json`
