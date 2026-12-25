import { createContext, useContext, type CSSProperties } from "react";
import { formatOklch, gamutMap, generateColorScale, oklchToRgb, rgbToHex, type ColorStep } from "virtari-color-engine";

export const BRAND_HUE = 292;
/** Hue of the pictures behind the landing. site.css turns them to the default brand. */
const PICTURE_HUE = 265;

/* Lightness and chroma of the Virtari gray, steps 1 to 12. Only the hue moves. */
const LIGHT = [[.99, .002], [.975, .004], [.95, .006], [.925, .008], [.895, .01], [.86, .012], [.81, .014], [.735, .017], [.58, .02], [.53, .02], [.44, .018], [.2, .015]];
const DARK = [[.178, .008], [.21, .009], [.245, .01], [.275, .011], [.305, .012], [.345, .013], [.395, .014], [.46, .015], [.53, .016], [.585, .016], [.78, .012], [.94, .006]];
export const STEPS = LIGHT.length;

function themeVariables(hue: number, theme: "light" | "dark") {
  const seed = rgbToHex(oklchToRgb(gamutMap({ l: .55, c: .2, h: hue })));
  const primary = generateColorScale(seed, theme);
  const style: Record<string, string> = { "--vds-neutral-hue": String(hue), "--mesh-filter": `hue-rotate(${hue - PICTURE_HUE}deg)` };
  (theme === "light" ? LIGHT : DARK).forEach(([l, c], index) => {
    style[`--vds-color-neutral-${index + 1}`] = formatOklch({ l, c, h: hue });
    style[`--vds-color-primary-${index + 1}`] = primary[`${index + 1}` as ColorStep];
  });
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
