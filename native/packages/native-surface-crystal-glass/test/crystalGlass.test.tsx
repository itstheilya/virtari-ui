import { StyleSheet } from "react-native";
import { ControlGlass, Surface, createTheme } from "@virtari-packages/native-core";
import { render, screen } from "@virtari-packages/native-test";
import { LIQUID_OPTICS, LiquidLens, glassTint, liquidGlass } from "@virtari-packages/native-surface-liquid-glass";
import { CrystalMaterial, crystalGlass, crystalRim } from "../src";

const hosts = (name: string) => JSON.stringify(screen.toJSON()).match(new RegExp(`"type":"[^"]*${name}[^"]*"`, "g"))?.length ?? 0;
type Node = { type: string; props: Record<string, unknown>; children: Node[] | null };
const find = (node: Node | null, testID: string): Node | null => {
  if (!node || typeof node !== "object") return null;
  if (node.props?.testID === testID) return node;
  for (const child of node.children ?? []) { const hit = find(child, testID); if (hit) return hit; }
  return null;
};
/** The glass layer of a surface: its first child, as plain data. */
const glassOf = (testID: string) => find(screen.toJSON() as unknown as Node, testID)!.children![0]!;
const crystal = createTheme({ scheme: "light", surfaceStyle: crystalGlass });

test("it has its own name and material, and the shapes and the lens of liquid glass", () => {
  expect(crystalGlass).toMatchObject({ name: "crystal-glass", material: CrystalMaterial, lens: LiquidLens, glassControls: true });
  expect(crystalGlass.radius).toEqual(liquidGlass.radius);
});

test("a card and a control are the tint of the floor, a shine and the rim: no glass, no blur", async () => {
  await render(<Surface testID="card" />, { surfaceStyle: crystalGlass });
  expect(hosts("ExpoGlassEffect") + hosts("ExpoBlur")).toBe(0);
  expect(StyleSheet.flatten(glassOf("card").props.style as never)).toMatchObject({ backgroundColor: crystal.surface.surface.fill, boxShadow: crystalRim(false) });
  await render(<ControlGlass radius={12} dye="rgba(119, 34, 242, 0.3)" />, { surfaceStyle: crystalGlass });
  expect(hosts("ExpoGlassEffect") + hosts("ExpoBlur")).toBe(0);
  expect(JSON.stringify(screen.toJSON())).toContain(glassTint(crystal.surface.navigation.fill, null, "rgba(119, 34, 242, 0.3)"));
});

test.each([["navigation", "control"], ["overlay", "pane"]] as const)("a %s stays on the screen and keeps the system's glass", async (role, piece) => {
  await render(<Surface role={role} testID="glass" />, { surfaceStyle: crystalGlass });
  expect(hosts("ExpoGlassEffect")).toBe(1);
  expect(glassOf("glass").props.tintColor).toBe(glassTint(crystal.surface[role].fill, LIQUID_OPTICS.system[piece]));
});

test("a light card casts its own shadow, which the system's glass did before", () => {
  expect(crystal.surface.surface.shadow).toMatch(/^0px 6px 16px -4px /);
  expect(crystal.surface.navigation.shadow).toBeNull();
});

test("with reduced transparency it is the same solid table as liquid glass", () => {
  const plain = { scheme: "light", reduceTransparency: true } as const;
  expect(createTheme({ ...plain, surfaceStyle: crystalGlass }).surface).toEqual(createTheme({ ...plain, surfaceStyle: liquidGlass }).surface);
});
