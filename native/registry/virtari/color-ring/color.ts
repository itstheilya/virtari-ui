/* OKLCH to linear sRGB, by Björn Ottosson's matrices. */
function toLinear(l: number, c: number, hue: number) {
  "worklet";
  const angle = (hue * Math.PI) / 180;
  const a = c * Math.cos(angle);
  const b = c * Math.sin(angle);
  const x = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const y = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const z = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * x - 3.3077115913 * y + 0.2309699292 * z,
    -1.2684380046 * x + 2.6097574011 * y - 0.3413193965 * z,
    -0.0041960863 * x - 0.7034186147 * y + 1.707614701 * z,
  ];
}

const inside = (rgb: number[]) => { "worklet"; return rgb.every((channel) => channel > -1e-4 && channel < 1.0001); };
const encode = (value: number) => {
  "worklet";
  const v = Math.min(1, Math.max(0, value));
  const channel = Math.round((v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055) * 255);
  return channel.toString(16).padStart(2, "0");
};

/** sRGB hex of an OKLCH color, with less chroma where the screen cannot show it. */
export function oklchHex(l: number, wanted: number, hue: number): string {
  "worklet";
  let chroma = wanted;
  if (!inside(toLinear(l, chroma, hue))) {
    let low = 0;
    let high = chroma;
    for (let i = 0; i < 12; i++) {
      chroma = (low + high) / 2;
      if (inside(toLinear(l, chroma, hue))) low = chroma;
      else high = chroma;
    }
    chroma = low;
  }
  return `#${toLinear(l, chroma, hue).map(encode).join("")}`;
}

/** The color a hue stands for, as sRGB hex. Every one has the same lightness, and carries white text at 4.5:1. */
export function hueColor(hue: number): string {
  "worklet";
  return oklchHex(0.55, 0.2, hue);
}
