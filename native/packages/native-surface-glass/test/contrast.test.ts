import { createTheme } from "@virtari-packages/native-tokens";
import { liquidGlass } from "@virtari-packages/native-surface-liquid-glass";
import { glass } from "../src";

type Rgba = [number, number, number, number];
const parse = (color: string): Rgba => {
  if (color[0] === "#") { const n = parseInt(color.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255, 1]; }
  const [r, g, b, a = 1] = color.match(/[\d.]+/g)!.map(Number);
  return [r!, g!, b!, a];
};
const over = (top: Rgba, under: Rgba): Rgba => [0, 1, 2].map((i) => top[i]! * top[3] + under[i]! * (1 - top[3])).concat(1) as Rgba;
const luminance = (color: Rgba) => {
  const [r, g, b] = color.slice(0, 3).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (ink: Rgba, ground: Rgba) => {
  const [light, dark] = [luminance(over(ink, ground)), luminance(ground)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
};

describe.each(["light", "dark", "dark-oled"] as const)("glass in %s", (scheme) => {
  const worst = (surfaceStyle: typeof glass, role: "surface" | "navigation" | "overlay" | "field", ink: "text" | "textMuted" | "textPlaceholder") => {
    const theme = createTheme({ scheme, surfaceStyle });
    return Math.min(...["#000000", "#ffffff", theme.color.primarySolid].map((backdrop) =>
      contrast(parse(theme.color[ink]), over(parse(theme.surface[role].fill), parse(backdrop)))));
  };

  test("muted text is readable over any backdrop on glass, and a placeholder in a liquid field", () => {
    for (const role of ["surface", "navigation", "overlay"] as const) expect(worst(glass, role, "textMuted")).toBeGreaterThanOrEqual(4.5);
    expect(worst(liquidGlass, "field", "textPlaceholder")).toBeGreaterThanOrEqual(4.5);
  });

  // Liquid glass is clear all over: only primary ink is held on it. Its own package tests every system.
  test("primary text is readable on liquid glass", () => {
    for (const role of ["surface", "navigation", "overlay"] as const) expect(worst(liquidGlass, role, "text")).toBeGreaterThanOrEqual(4.5);
  });
});
