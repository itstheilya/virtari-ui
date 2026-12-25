import { Surface, createTheme } from "@virtari-packages/native-core";
import { render, screen } from "@virtari-packages/native-test";
import { LiquidMaterial, liquidGlass } from "../src";

const hosts = (name: string) => JSON.stringify(screen.toJSON()).match(new RegExp(`"type":"[^"]*${name}[^"]*"`, "g"))?.length ?? 0;

test("the mode names itself and brings its material", () => {
  expect(liquidGlass.name).toBe("liquid-glass");
  expect(liquidGlass.material).toBe(LiquidMaterial);
  const { surface } = createTheme({ surfaceStyle: liquidGlass });
  expect([surface.surface.kind, surface.navigation.kind, surface.overlay.kind]).toEqual(["glass", "liquid", "liquid"]);
  expect(surface.field.cue).toBe("border");
});

test("where the system has Liquid Glass, a bar is drawn in it with the tint of the contrast floor", async () => {
  await render(<Surface role="navigation" testID="bar" />, { surfaceStyle: liquidGlass });
  expect(hosts("ExpoGlassEffect")).toBe(1);
  expect(hosts("ExpoBlur")).toBe(0);
  expect(JSON.stringify(screen.toJSON())).toContain(createTheme({ scheme: "light", surfaceStyle: liquidGlass }).surface.navigation.fill);
  expect(screen.getByTestId("bar")).toHaveStyle({ backgroundColor: "transparent" });
});
