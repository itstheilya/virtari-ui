/** Applies an opacity to any color this package produces: #rgb, #rrggbb, rgb(), rgba() or transparent. */
export function withAlpha(color: string, alpha: number): string {
  "worklet";
  if (color === "transparent") return color;
  if (color[0] === "#") {
    const hex = color.length === 4 ? color.slice(1).split("").map((c) => c + c).join("") : color.slice(1, 7);
    const n = parseInt(hex, 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
  }
  const parts = color.match(/[\d.]+/g);
  if (!parts || parts.length < 3) return color;
  return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${Number(((parts[3] === undefined ? 1 : Number(parts[3])) * alpha).toFixed(3))})`;
}

const inks = new Map<string, string>();

/**
 * A color as a label on clear glass: its hue, as dark as text on light glass and as light as text on dark glass
 * (OKLCH lightness 0.25 and 0.88). Colors told apart by hue stay apart, whatever lies behind the glass.
 */
export function glassInk(color: string, dark: boolean): string {
  const key = `${color}${dark ? "|dark" : "|light"}`, known = inks.get(key);
  if (known) return known;
  const parts = withAlpha(color, 1).match(/[\d.]+/g);
  if (!parts || parts.length < 3) return color;
  const [r, g, b] = parts.slice(0, 3).map((part) => { const v = Number(part) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const L = dark ? Math.max(lightness, 0.88) : Math.min(lightness, 0.25), chroma = Math.hypot(a, bb);
  const linear = (share: number): [number, number, number] => {
    const [x, y] = [a * share, bb * share];
    const p = (L + 0.3963377774 * x + 0.2158037573 * y) ** 3, q = (L - 0.1055613458 * x - 0.0638541728 * y) ** 3, t = (L - 0.0894841775 * x - 1.291485548 * y) ** 3;
    return [4.0767416621 * p - 3.3077115913 * q + 0.2309699292 * t, -1.2684380046 * p + 2.6097574011 * q - 0.3413193965 * t, -0.0041960863 * p - 0.7034186147 * q + 1.707614701 * t];
  };
  // The most chroma that sRGB holds at this lightness, so the hue does not turn.
  const most = dark && chroma > 0.11 ? 0.11 / chroma : 1;
  let low = 0, high = most;
  if (linear(most).every((v) => v >= -0.0001 && v <= 1.0001)) low = most;
  else for (let i = 0; i < 12; i++) { const mid = (low + high) / 2; if (linear(mid).every((v) => v >= 0 && v <= 1)) low = mid; else high = mid; }
  const ink = `#${linear(low).map((v) => { const c = Math.min(1, Math.max(0, v)); return Math.round((c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055) * 255).toString(16).padStart(2, "0"); }).join("")}`;
  if (inks.size > 200) inks.clear();
  inks.set(key, ink);
  return ink;
}
