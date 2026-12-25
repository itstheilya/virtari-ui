import type { Theme } from "@virtari-packages/native-core";

export const TOOLBAR = {
  icon: 20,
  /** A bar at least this wide centres its tools, floats above the keyboard and wraps in the `top` placement. */
  wideFrom: 600,
  /** The current color of a color tool, drawn under its icon. */
  swatchBar: { width: 16, height: 3 },
  /** The scroll buttons at the ends of a row that holds more tools. */
  chevron: 24,
  chevronIcon: 16,
  /** The tallest a panel or a list of suggestions gets, and the least it keeps in a low window. */
  panelMax: 288,
  panelMin: 96,
  /** Suggestion rows in view before the list scrolls. The half row shows that there are more. */
  suggestionRows: 3.5,
  swatch: 30,
  swatchCheck: 16,
  /** Narrowest tile of a choice grid: three fit side by side in a 320 point bar. */
  tile: 84,
  tileMax: 132,
  /** Most tiles a row of the widest bar holds, less one. */
  tileFill: 8,
  /** A link row at least this wide puts its two fields side by side. */
  linkWide: 520,
  /** Press travel of the bar when it arrives above the keyboard. */
  rise: 24,
  exit: 140,
} as const;

/** Tools are 40 points, pressed through 44. A low window, such as a phone on its side, gets the 36 point row. */
export const toolSize = (theme: Theme, short: boolean) => (short ? theme.size.xs : theme.size.sm);

/** Black or white, whichever reads better on `color`. Null when the color is not hex or rgb(). */
export function readableInk(theme: Theme, color: string): string | null {
  let channels: number[] | null = null;
  const hex = /^#([\da-f]{3,8})$/i.exec(color.trim())?.[1];
  if (hex && (hex.length === 3 || hex.length === 4)) channels = [0, 1, 2].map((i) => parseInt(hex[i]! + hex[i]!, 16));
  else if (hex && (hex.length === 6 || hex.length === 8)) channels = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  else if (/^rgba?\(/i.test(color.trim())) channels = (color.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  if (!channels || channels.length < 3 || channels.some(Number.isNaN)) return null;
  const [r, g, b] = channels.map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  // The point where black and white have the same contrast.
  return luminance > 0.179 ? theme.color.black : theme.color.white;
}
