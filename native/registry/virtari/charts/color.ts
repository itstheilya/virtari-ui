import { Skia } from "react-native-skia";

type Lab = [l: number, a: number, b: number];

const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const encoded = (c: number) => Math.min(1, Math.max(0, c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055));

function toLab(color: string): Lab {
  const [r = 0, g = 0, b = 0] = Array.from(Skia.Color(color)).map(linear);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

/** `share` of one color in another, mixed in oklab as `color-mix` does on the web. */
export function mixColors(color: string, into: string, share: number): string {
  const a = toLab(color);
  const b = toLab(into);
  const [L, A, B] = a.map((v, i) => v * share + b[i]! * (1 - share)) as Lab;
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3;
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3;
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((c) => Math.round(encoded(c) * 255));
  return `rgb(${rgb.join(", ")})`;
}

/** Dark ink on light fills and white on dark ones, whatever the theme makes of the fill. */
export const inkOn = (fill: string) => (toLab(fill)[0] > 0.58 ? "#000000" : "#ffffff");
