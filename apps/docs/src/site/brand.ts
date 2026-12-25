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

/** The brand color a hue stands for, as the color engine seeds it. */
export const seedFor = (hue: number) => rgbToHex(oklchToRgb(gamutMap({ l: .55, c: .2, h: hue })));

/* The gray scale reads its hue from one token, so only that and the brand scale are set here. */
function scaleRule(hue: number, theme: "light" | "dark") {
  const scale = generateColorScale(seedFor(hue), theme);
  let body = `--vds-neutral-hue:${hue.toFixed(1)};`;
  for (let step = 1; step <= STEPS; step++) body += `--vds-color-primary-${step}:${scale[`${step}` as ColorStep]};`;
  return body;
}

/* Every nested `data-theme` starts its palette again, so each one takes the chosen brand. */
const sheet = (scope: string) => {
  let style: HTMLStyleElement | null = null;
  return {
    paint(hue: number) {
      style ??= document.head.appendChild(document.createElement("style"));
      style.textContent = (["light", "dark"] as const).map(theme => `${scope}[data-theme="${theme}"], ${scope} [data-theme="${theme}"] {${scaleRule(hue, theme)}}`).join("");
    },
    clear() { style?.remove(); style = null; },
  };
};

/* Two stylesheets, written without a render. While the dial turns, only the parts in view follow it: restyling the
   whole landing would take most of a frame. The rest is painted once, when the turn has settled. */
const settled = sheet(".landing"), live = sheet(".landing [data-live]");

/** Colors the parts marked `data-live` in a hue. Cheap enough for every frame. */
export const paintLive = (hue: number) => live.paint(hue);
/** Colors the whole landing in a hue. */
export function paintBrand(hue: number) { settled.paint(hue); live.clear(); }
/** Gives the landing the installed brand back: the tokens already hold it. */
export function clearBrand() { settled.clear(); live.clear(); }
