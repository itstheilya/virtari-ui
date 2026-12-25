import { createTheme } from "@virtari-packages/native-tokens";
import { GLASS_MUTED_INK } from "@virtari-packages/native-core";
import { LIQUID_FLOOR } from "@virtari-packages/native-surface-liquid-glass";
import { CRYSTAL_SHINE, crystalGlass } from "../src";

type Rgb = [number, number, number];
const parse = (color: string): number[] => color.startsWith("#")
  ? [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
  : color.match(/[\d.]+/g)!.map(Number);
const over = (top: readonly number[], under: Rgb): Rgb => [0, 1, 2].map((i) => top[i]! * top[3]! + under[i]! * (1 - top[3]!)) as Rgb;
const luminance = (color: Rgb) => {
  const [r, g, b] = color.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};
const contrast = (ink: Rgb, ground: Rgb) => {
  const [light, dark] = [luminance(ink), luminance(ground)].sort((a, b) => b - a);
  return (light! + 0.05) / (dark! + 0.05);
};

const STRONG = ["#000000", "#ffffff", "#808080", "#ff0000", "#00ff00", "#0000ff", "#ffff00", "#ff00ff", "#00ffff"];

test.each(["light", "dark", "dark-oled"] as const)("muted ink holds 4.5:1 on a still card under the shine in %s", (scheme) => {
  const theme = createTheme({ scheme, surfaceStyle: crystalGlass }), tone = scheme === "light" ? "light" : "dark";
  const fill = parse(theme.surface.surface.fill), ink = parse(theme.color.text).slice(0, 3);
  expect(fill[3]).toBe(LIQUID_FLOOR[tone]);
  // The shine has fallen to half where the first line of a card or a button begins.
  const shine = [255, 255, 255, CRYSTAL_SHINE[tone] * 0.5];
  for (const color of [...STRONG, theme.color.primarySolid, theme.color.dangerSolid, theme.surface.canvas]) {
    const ground = over(shine, over(fill, parse(color).slice(0, 3) as Rgb));
    expect(contrast(over([...ink, GLASS_MUTED_INK], ground), ground)).toBeGreaterThanOrEqual(4.5);
  }
});
