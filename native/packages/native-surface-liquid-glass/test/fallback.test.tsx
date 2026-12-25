import { Surface } from "@virtari-packages/native-core";
import { render, screen } from "@virtari-packages/native-test";
import { hasSystemGlass, liquidGlass } from "../src";

jest.mock("expo-glass-effect", () => ({ ...jest.requireActual("expo-glass-effect"), isLiquidGlassAvailable: () => false }));

test("where the system has no Liquid Glass, it draws the blur of the glass mode", async () => {
  expect(hasSystemGlass).toBe(false);
  await render(<Surface role="navigation" />, { surfaceStyle: liquidGlass });
  const tree = JSON.stringify(screen.toJSON());
  expect(tree).toMatch(/ExpoBlur/);
  expect(tree).not.toMatch(/ExpoGlassEffect/);
});
