export interface RgbaColor {
  r: number;
  g: number;
  b: number;
  a: number;
}

export interface HsvaColor {
  h: number;
  s: number;
  v: number;
  a: number;
}

export interface HslaColor {
  h: number;
  s: number;
  l: number;
  a: number;
}

/** Lightness 0 to 100, chroma 0 to about 0.4, hue in degrees. */
export interface OklchaColor {
  l: number;
  c: number;
  h: number;
  a: number;
}

export type ColorPickerFormat = "hex" | "rgb" | "hsl" | "hsb" | "oklch";
export type ColorPickerType = "solid" | "linear" | "radial";
export type GradientShape = "circle" | "ellipse";

export interface ColorStop {
  id: string;
  color: RgbaColor;
  position: number;
}

export interface SolidColorValue {
  type: "solid";
  color: RgbaColor;
}

export interface LinearGradientValue {
  type: "linear";
  repeating: boolean;
  angle: number;
  stops: ColorStop[];
}

export interface RadialGradientValue {
  type: "radial";
  repeating: boolean;
  shape: GradientShape;
  centerX: number;
  centerY: number;
  stops: ColorStop[];
}

export type ColorPickerValue =
  | SolidColorValue
  | LinearGradientValue
  | RadialGradientValue;

export interface ColorPickerChangeDetail {
  value: ColorPickerValue;
  cssValue: string;
  activeColor: RgbaColor;
  format: ColorPickerFormat;
}

/** A color, or a color with the name a screen reader says instead of its hex. */
export type ColorPickerSwatch = string | { color: string; label: string };
