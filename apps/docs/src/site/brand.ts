import { createContext, useContext, type CSSProperties } from "react";
import { gamutMap, generateColorScale, oklchToRgb, rgbToHex, rgbToOklch, type ColorStep } from "virtari-color-engine";

/** The hue of the installed brand color, read from the token, so a new brand color needs no edit here. */
export function tokenHue() {
  const context = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const value = getComputedStyle(document.documentElement).getPropertyValue("--vds-color-primary-9").trim();
  /* A wide-gamut token is read as written: the canvas would clip it to sRGB and turn the hue. */
  const written = /^oklch\(\s*[\d.%]+\s+[\d.%]+\s+([\d.]+)/.exec(value);
  if (written) return Math.round(Number(written[1])) % 360;
  if (!context || !value) return 0;
  context.fillStyle = value;
  context.fillRect(0, 0, 1, 1);
  const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
  return Math.round(rgbToOklch({ r: r / 255, g: g / 255, b: b / 255 }).h) % 360;
}
export const STEPS = 12;

/* The gray scale reads its hue from one token, so only that and the brand scale are set here. */
/** The brand color a hue stands for, as the color engine seeds it. */
export const seedFor = (hue: number) => rgbToHex(oklchToRgb(gamutMap({ l: .55, c: .2, h: hue })));

function themeVariables(hue: number, theme: "light" | "dark") {
  const seed = seedFor(hue);
  const primary = generateColorScale(seed, theme);
  const style: Record<string, string> = { "--vds-neutral-hue": String(hue) };
  for (let step = 1; step <= STEPS; step++) style[`--vds-color-primary-${step}`] = primary[`${step}` as ColorStep];
  return style as CSSProperties;
}

export type Brand = { light?: CSSProperties; dark?: CSSProperties };

/** Palettes for a chosen hue. Nothing chosen needs none: the tokens already hold the brand. */
export function brandFor(hue: number | null): Brand {
  return hue === null ? {} : { light: themeVariables(hue, "light"), dark: themeVariables(hue, "dark") };
}

/** Every nested `data-theme` starts its palette again, so each one takes the chosen brand from here. */
export const BrandContext = createContext<Brand>({});
export const useBrand = () => useContext(BrandContext);
