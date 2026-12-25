import { createTheme } from "@virtari-packages/native-tokens";
import { elevated } from "../src";

test.each(["light", "dark", "dark-oled"] as const)("elevated separates by shadow in %s", (scheme) => {
  const theme = createTheme({ scheme, surfaceStyle: elevated });
  expect(theme.surfaceStyle).toBe("elevated");
  for (const role of ["surface", "navigation", "overlay"] as const) expect(theme.surface[role]).toMatchObject({ kind: "solid", shadow: expect.any(String) });
  expect(theme.surface.surface.rim === null).toBe(scheme === "light");
  expect(theme.surface.surface.border === null).toBe(scheme !== "dark-oled");
});
