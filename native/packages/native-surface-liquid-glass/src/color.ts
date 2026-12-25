type Rgba = readonly [number, number, number, number];

/** Hex (3, 4, 6 or 8 digits) and `rgb()` or `rgba()`. Null for anything else, such as a platform color. */
export function parseColor(color: string): Rgba | null {
  if (color[0] === "#") {
    const hex = color.length < 6 ? [...color.slice(1)].map((digit) => digit + digit).join("") : color.slice(1);
    const n = parseInt(hex.slice(0, 6), 16);
    if (Number.isNaN(n) || (hex.length !== 6 && hex.length !== 8)) return null;
    return [n >> 16, (n >> 8) & 255, n & 255, hex.length === 8 ? parseInt(hex.slice(6), 16) / 255 : 1];
  }
  if (!color.startsWith("rgb")) return null;
  const [r, g, b, a = 1] = (color.match(/[\d.]+/g) ?? []).map(Number);
  return r === undefined || g === undefined || b === undefined ? null : [r, g, b, a];
}

/**
 * The color a glass is tinted with: `tint` at `opacity` (its own when null), with `dye` laid over it.
 * One color, so a system glass takes it as its tint and nothing is drawn twice.
 */
export function glassTint(tint: string, opacity: number | null, dye?: string): string {
  const under = parseColor(tint);
  if (!under) return tint;
  const base = opacity ?? under[3], over = dye ? parseColor(dye) : null;
  if (!over) return `rgba(${under[0]}, ${under[1]}, ${under[2]}, ${base})`;
  const rest = base * (1 - over[3]), a = over[3] + rest;
  const channel = (i: 0 | 1 | 2) => (a ? Math.round((over[i] * over[3] + under[i] * rest) / a) : 0);
  return `rgba(${channel(0)}, ${channel(1)}, ${channel(2)}, ${Number(a.toFixed(3))})`;
}
