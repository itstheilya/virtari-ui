import { createContext, useContext, type CSSProperties } from "react";
import { gamutMap, generateColorScale, oklchToRgb, rgbToHex, type ColorStep } from "virtari-color-engine";

export const BRAND_HUE = 265;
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

/** Palettes for a hue. The default hue needs none: the tokens already hold it. */
export function brandFor(hue: number): Brand {
  return hue === BRAND_HUE ? {} : { light: themeVariables(hue, "light"), dark: themeVariables(hue, "dark") };
}

/** Every nested `data-theme` starts its palette again, so each one takes the chosen brand from here. */
export const BrandContext = createContext<Brand>({});
export const useBrand = () => useContext(BrandContext);
