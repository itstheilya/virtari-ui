import { AccessibilityInfo, StyleSheet } from "react-native";
import { ControlGlass, Surface, createTheme, useGlassLens, useTheme } from "@virtari-packages/native-core";
import { render, screen, waitFor } from "@virtari-packages/native-test";
import { CrystalMaterial, LIQUID_OPTICS, LiquidLens, LiquidMaterial, crystalGlass, crystalRim, hasSystemGlass, liquidGlass } from "../src";
import { glassTint } from "../src/color";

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
const theme = createTheme({ scheme: "light", surfaceStyle: liquidGlass });

test("the mode names itself and brings its material, its lens and glass controls", () => {
  expect(liquidGlass).toMatchObject({ name: "liquid-glass", material: LiquidMaterial, lens: LiquidLens, glassControls: true });
  const { surface } = theme;
  expect([surface.surface.kind, surface.navigation.kind, surface.overlay.kind]).toEqual(["liquid", "liquid", "liquid"]);
  expect(surface.field.cue).toBe("border");
});

test("clear glass has no drawn border and no rim of the table's: the material lights its own", () => {
  for (const role of ["surface", "navigation", "overlay"] as const) expect(theme.surface[role]).toMatchObject({ border: null, rim: null });
});

test("the system's glass casts the low shadow itself, and an overlay keeps its wide one", () => {
  expect(hasSystemGlass).toBe(true);
  expect([theme.surface.surface.shadow, theme.surface.navigation.shadow]).toEqual([null, null]);
  expect(theme.surface.overlay.shadow).toMatch(/^0px 16px 36px 0px .+, 0px 26px 56px 0px /);
});

test("a flush bar keeps its outline and its lit rim outside of what is seen", async () => {
  await render(<Surface role="navigation" flush testID="glass" />, { surfaceStyle: liquidGlass });
  const clip = glassOf("glass"), glass = clip.children![0]!;
  expect(StyleSheet.flatten(clip.props.style as never)).toMatchObject({ overflow: "hidden", top: 0, bottom: 0 });
  expect(StyleSheet.flatten(glass.props.style as never)).toMatchObject({ top: -20, bottom: -20, left: -20, right: -20 });
  await render(<Surface role="navigation" flush testID="solid" />);
  expect(StyleSheet.flatten(screen.getByTestId("solid").props.style).borderWidth).toBeUndefined();
});

test.each([["surface", "card"], ["navigation", "control"], ["overlay", "pane"]] as const)("a %s is the system's regular glass with the tint of a %s, and is not clipped", async (role, piece) => {
  await render(<Surface role={role} radius={[20, 20, 0, 0]} testID="glass" />, { surfaceStyle: liquidGlass });
  expect(hosts("ExpoGlassEffect")).toBe(1);
  expect(hosts("ExpoBlur")).toBe(0);
  const { props } = glassOf("glass");
  expect(props).toMatchObject({ glassEffectStyle: "regular", colorScheme: "light", pointerEvents: "none", tintColor: glassTint(theme.surface[role].fill, LIQUID_OPTICS.system[piece]) });
  expect(StyleSheet.flatten(props.style as never)).toMatchObject({ overflow: "visible", borderTopStartRadius: 20, borderBottomEndRadius: 0 });
  expect(screen.getByTestId("glass")).toHaveStyle({ backgroundColor: "transparent" });
  expect(StyleSheet.flatten(screen.getByTestId("glass").props.style).borderWidth).toBeUndefined();
});

test("a dialog and a toast say which piece they are, and cover more than a menu", async () => {
  const { system } = LIQUID_OPTICS;
  await render(<Surface role="overlay" piece="sheet" testID="glass" />, { surfaceStyle: liquidGlass });
  expect(glassOf("glass").props.tintColor).toBe(glassTint(theme.surface.overlay.fill, system.sheet));
  expect(system.pane).toBeLessThan(system.notice);
  expect(system.notice).toBeLessThan(system.sheet);
});

describe("crystal glass", () => {
  const crystal = createTheme({ scheme: "light", surfaceStyle: crystalGlass });

  test("is the same mode with the same lens", () => {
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
});

test("a dye goes into the tint of the system's glass, not over it", async () => {
  await render(<ControlGlass radius={12} dye="rgba(119, 34, 242, 0.3)" interactive />, { surfaceStyle: liquidGlass });
  expect(hosts("ExpoGlassEffect")).toBe(1);
  const tree = JSON.stringify(screen.toJSON());
  expect(tree).toContain(glassTint(theme.surface.navigation.fill, LIQUID_OPTICS.system.control, "rgba(119, 34, 242, 0.3)"));
  expect(tree).toContain('"isInteractive":true');
  expect(tree).not.toContain("rgba(119, 34, 242, 0.3)");
});

test("muted ink on it is 88% of the text color, and a surface on glass is not glass again", async () => {
  let muted = "";
  const Probe = () => { muted = useTheme().color.textMuted; return null; };
  await render(<Surface><Probe /><Surface testID="inner" /></Surface>, { surfaceStyle: liquidGlass });
  expect(muted).toBe(`${theme.color.text}e0`);
  expect(hosts("ExpoGlassEffect")).toBe(1);
  expect(screen.getByTestId("inner")).toHaveStyle({ backgroundColor: theme.surface.surface.solid });
});

test("the lens is offered to a travelling selection, and not under reduced transparency", async () => {
  let lens: unknown;
  const Probe = () => { lens = useGlassLens(); return null; };
  await render(<Probe />, { surfaceStyle: liquidGlass });
  expect(lens).toBe(LiquidLens);
  jest.spyOn(AccessibilityInfo, "isReduceTransparencyEnabled").mockResolvedValue(true);
  await render(<Probe />, { surfaceStyle: liquidGlass });
  await waitFor(() => expect(lens).toBeNull());
});
