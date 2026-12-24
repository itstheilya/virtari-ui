import { Text } from "react-native";
import { ThemeScope, createTheme, useTheme, type ColorName, type ColorScheme } from "@virtari-packages/native-core";
import { render, screen } from "@virtari-packages/native-test";
import { contrastRatio, createBrand, generateColorScale, oklchToRgb, parseOklch, rgbToHex } from "../src";

const SCHEMES: ColorScheme[] = ["light", "dark", "dark-oled"];
const SEEDS = ["#3665E4", "#7C3AED", "#E11D48", "#F59E0B", "#FACC15", "#10B981", "#00FF00", "#00FFFF", "#0000FF", "#FF00FF", "#111111", "#FFFFFF"];

test("covers every role that takes its default from the primary scale", () => {
  const brand = createBrand({ primary: "#E11D48", accent: "#0EA5E9" });
  for (const scheme of SCHEMES) {
    const { color, palette } = createTheme({ scheme });
    for (const family of ["primary", "accent"] as const) {
      const steps = new Set(Object.values(palette[family]));
      const roles = (Object.keys(color) as ColorName[]).filter((name) => steps.has(color[name]) || name.toLowerCase().includes(family));
      expect(roles.length).toBeGreaterThan(15);
      expect(roles.filter((name) => !brand[scheme][name])).toEqual([]);
    }
  }
});

test("roles take the steps the web tokens take", () => {
  const { light, dark } = createBrand({ primary: "#7C3AED" });
  const step = (scheme: "light" | "dark", n: "3" | "4" | "9" | "10" | "11") => rgbToHex(oklchToRgb(parseOklch(generateColorScale("#7C3AED", scheme)[n]))).toLowerCase();
  expect(light).toMatchObject({ primarySolid: step("light", "9"), primarySolidHover: step("light", "10"), primarySolidActive: step("light", "11"), primaryText: step("light", "11"), primaryBg: step("light", "3"), onPrimary: "#ffffff" });
  expect(dark).toMatchObject({ primarySolid: step("dark", "9"), primaryText: step("dark", "11"), primaryContainer: step("dark", "4") });
  expect(light.onAccent).toBeUndefined();
});

test.each(SEEDS)("%s stays readable everywhere", (primary) => {
  const brand = createBrand({ primary, accentStrategy: "complementary" });
  for (const scheme of SCHEMES) {
    const { color: c } = createTheme({ scheme, colors: brand });
    const text: [string, string, string][] = [
      ["ink", c.onPrimary, c.primarySolid], ["ink hover", c.onPrimary, c.primarySolidHover], ["ink active", c.onPrimary, c.primarySolidActive],
      ["accent ink", c.onAccent, c.accentSolid], ["accent ink active", c.onAccent, c.accentSolidActive],
      ["text", c.primaryText, c.bg], ["text on field", c.primaryText, c.bgMuted], ["text on tint", c.primaryText, c.primaryBg], ["text on pressed tint", c.primaryText, c.primaryBgActive],
      ["accent text", c.accentText, c.accentBgActive], ["link hover", c.textLinkHover, c.bg], ["container", c.onPrimaryContainer, c.primaryContainer],
      ["body on selected", c.text, c.surfaceSelected],
    ];
    for (const [what, ink, on] of text) expect({ scheme, what, ok: contrastRatio(ink, on) >= 4.5 }).toEqual({ scheme, what, ok: true });
    for (const cue of [c.ring, c.borderInputFocus, c.iconPrimary, c.borderPrimaryStrong]) expect(contrastRatio(cue, c.bg)).toBeGreaterThanOrEqual(3);
  }
});

test("the provider and a scope take the brand and follow the scheme", async () => {
  const brand = createBrand({ primary: "#E11D48" });
  const Probe = ({ id }: { id: string }) => <Text testID={id}>{useTheme().color.primarySolid}</Text>;
  await render(<><Probe id="light" /><ThemeScope scheme="dark"><Probe id="dark" /></ThemeScope><ThemeScope colors={{ primarySolid: "#123456" }}><Probe id="flat" /></ThemeScope></>, { colors: brand });
  expect(screen.getByTestId("light")).toHaveTextContent(brand.light.primarySolid!);
  expect(screen.getByTestId("dark")).toHaveTextContent(brand.dark.primarySolid!);
  expect(screen.getByTestId("flat")).toHaveTextContent("#123456");
});

test("rejects what is not hex", () => {
  expect(() => createBrand({ primary: "tomato" })).toThrow(/hex/);
});
