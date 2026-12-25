import { Platform, StyleSheet } from "react-native";
import { ControlGlass, Surface, createTheme } from "@virtari-packages/native-core";
import { render, screen } from "@virtari-packages/native-test";
import { LIQUID_OPTICS, hasSystemGlass, liquidGlassFull as liquidGlass, liquidRim } from "../src";
import { glassTint } from "../src/color";

jest.mock("expo-glass-effect", () => ({ ...jest.requireActual("expo-glass-effect"), isLiquidGlassAvailable: () => false }));

const tree = () => JSON.stringify(screen.toJSON());
type Node = { type: string; props: Record<string, unknown>; children: Node[] | null };
const find = (node: Node | null, testID: string): Node | null => {
  if (!node || typeof node !== "object") return null;
  if (node.props?.testID === testID) return node;
  for (const child of node.children ?? []) { const hit = find(child, testID); if (hit) return hit; }
  return null;
};
/** The glass layer of a surface: its first child, as plain data. */
const glassOf = (testID: string) => find(screen.toJSON() as unknown as Node, testID)!.children![0]!;
const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>;
const theme = createTheme({ scheme: "light", surfaceStyle: liquidGlass });
const os = Platform.OS;
afterEach(() => { Platform.OS = os; });

test("without the system's glass the shadows of a card and a bar are ours", () => {
  expect(hasSystemGlass).toBe(false);
  expect(theme.surface.surface.shadow).toMatch(/^0px 6px 16px -4px /);
  expect(theme.surface.navigation.shadow).toMatch(/^0px 12px 32px -8px /);
});

test("the rim is brightest at the top left, less at the lower right, and dimmer in dark", () => {
  expect(liquidRim(false)).toBe("inset 1px 1px 0.5px -0.5px rgba(255, 255, 255, 0.9), inset -1px -1px 0.5px -0.5px rgba(255, 255, 255, 0.54), inset 0px 0px 8px 0px rgba(255, 255, 255, 0.18)");
  expect(liquidRim(true)).toContain("rgba(255, 255, 255, 0.38)");
});

test.each([["surface", "card"], ["navigation", "control"], ["overlay", "pane"]] as const)("before iOS 26 a %s is a thin blur under the tint of the floor, with the rim on top", async (role, piece) => {
  await render(<Surface role={role} radius={[20, 20, 0, 0]} testID="glass" />, { surfaceStyle: liquidGlass });
  expect(tree()).not.toMatch(/ExpoGlassEffect/);
  const layer = glassOf("glass"), [blur, tint] = layer.children!;
  expect(layer.props.pointerEvents).toBe("none");
  expect(flat(layer.props.style)).toMatchObject({ overflow: "hidden", borderTopStartRadius: 20 });
  expect(blur!.children![0]!.props).toMatchObject({ intensity: LIQUID_OPTICS.blur[piece], tint: "systemUltraThinMaterialLight" });
  expect(LIQUID_OPTICS.blur[piece]).toBeLessThan(70);
  // The rim follows the corners of the clip it lies in.
  expect(flat(tint!.props.style)).toMatchObject({ backgroundColor: theme.surface[role].fill, boxShadow: liquidRim(false), borderTopStartRadius: 20, borderBottomEndRadius: 0 });
});

test("a dye is laid into the tint", async () => {
  await render(<ControlGlass radius={12} dye="rgba(119, 34, 242, 0.3)" />, { surfaceStyle: liquidGlass });
  expect(tree()).toContain(glassTint(theme.surface.navigation.fill, null, "rgba(119, 34, 242, 0.3)"));
});

test("the web tones the backdrop and takes a lighter tint: one view, no blur view", async () => {
  Platform.OS = "web";
  await render(<Surface role="navigation" radius={16} testID="glass" />, { surfaceStyle: liquidGlass, theme: "dark" });
  expect(tree()).not.toMatch(/ExpoBlur|ExpoGlassEffect/);
  const dark = createTheme({ scheme: "dark", surfaceStyle: liquidGlass });
  expect(flat(glassOf("glass").props.style)).toMatchObject({
    backdropFilter: "blur(6px) saturate(2) contrast(0.35) brightness(0.3)",
    backgroundColor: glassTint(dark.surface.navigation.fill, 0.14),
    boxShadow: liquidRim(true),
    overflow: "hidden",
  });
});

test("Android without a lens or a blur keeps the nearly opaque tint, with the dye in it", async () => {
  Platform.OS = "android";
  await render(<ControlGlass radius={12} dye="rgba(119, 34, 242, 0.3)" />, { surfaceStyle: liquidGlass });
  expect(tree()).not.toMatch(/ExpoBlur|ExpoGlassEffect/);
  const [, , , a] = tree().match(/"backgroundColor":"rgba\((\d+), (\d+), (\d+), ([\d.]+)\)"/)!.slice(1).map(Number);
  expect(a).toBeGreaterThanOrEqual(0.94);
});
