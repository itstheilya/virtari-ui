import { createPalette, hueOf, paletteFrom, rgbToLab, type Lab, type ShaderPalette, type ShaderPaletteName } from "@virtari-packages/shaders-core";

let probe: CanvasRenderingContext2D | null = null;

/** Any CSS color, painted on `under` when it is translucent. */
function readColor(value: string, under?: string): Lab {
  if (!probe) {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    probe = canvas.getContext("2d", { willReadFrequently: true })!;
  }
  probe.clearRect(0, 0, 1, 1);
  for (const color of [under, value]) {
    if (!color) continue;
    probe.fillStyle = "#000";
    probe.fillStyle = color;
    probe.fillRect(0, 0, 1, 1);
  }
  const [r = 0, g = 0, b = 0] = probe.getImageData(0, 0, 1, 1).data;
  return rgbToLab(r / 255, g / 255, b / 255);
}

/** Resolves a CSS value, `var()` included, in the theme of `host`. */
function resolve(host: HTMLElement, value: string): string {
  const element = document.createElement("i");
  element.style.color = value;
  element.hidden = true;
  host.append(element);
  const color = getComputedStyle(element).color;
  element.remove();
  return color;
}

export type ShaderPaletteInput = ShaderPaletteName | readonly string[];

export function readPalette(host: HTMLElement, palette: ShaderPaletteInput): { palette: ShaderPalette; dark: boolean } {
  const ground = readColor(resolve(host, "var(--shader-ground, var(--vds-canvas-bg, Canvas))"), resolve(host, "var(--vds-canvas-bg, Canvas)"));
  const dark = ground[0] < 0.55;
  if (typeof palette !== "string") return { palette: paletteFrom(palette.map((color) => readColor(resolve(host, color))), ground), dark };
  const hue = (token: string) => hueOf(readColor(resolve(host, token)));
  const brandHue = hue("var(--vds-color-primary-9)"), accentHue = hue("var(--vds-color-accent-9)");
  return { palette: createPalette(palette, { ground, brandHue, accentHue, dark }), dark };
}

/** The colors as CSS, for the plain gradient shown before the first frame and without WebGL. */
export const toCss = ([l, a, b]: Lab): string => `oklab(${l.toFixed(3)} ${a.toFixed(3)} ${b.toFixed(3)})`;
