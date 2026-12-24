import { createTheme, mergeColors } from "../src";

test("a flat map applies to every scheme", () => {
  for (const scheme of ["light", "dark", "dark-oled"] as const) {
    const { color } = createTheme({ scheme, colors: { primarySolid: "#6b46ff" } });
    expect(color.primarySolid).toBe("#6b46ff");
    expect(color.ring).toBe("#6b46ff");
  }
});

test("a map per scheme applies to its own, and dark-oled starts from dark", () => {
  const colors = { light: { text: "#111111" }, dark: { text: "#eeeeee", bg: "#101010" }, "dark-oled": { bg: "#000000" } };
  expect(createTheme({ scheme: "light", colors }).color.text).toBe("#111111");
  expect(createTheme({ scheme: "light", colors }).color.bg).toBe(createTheme().color.bg);
  expect(createTheme({ scheme: "dark", colors }).color).toMatchObject({ text: "#eeeeee", bg: "#101010" });
  expect(createTheme({ scheme: "dark-oled", colors }).color).toMatchObject({ text: "#eeeeee", bg: "#000000" });
  expect(createTheme({ scheme: "dark", colors: { light: { text: "#111111" } } }).color.text).toBe(createTheme({ scheme: "dark" }).color.text);
});

test("merges either form over the other", () => {
  const brand = { light: { primarySolid: "#aa0000" }, dark: { primarySolid: "#ff5555" } };
  const merged = mergeColors(brand, { text: "#222222" });
  expect(merged.light).toEqual({ primarySolid: "#aa0000", text: "#222222" });
  expect(merged["dark-oled"]).toEqual({ primarySolid: "#ff5555", text: "#222222" });
  expect(mergeColors({ text: "#222222" }, brand).dark).toEqual({ primarySolid: "#ff5555", text: "#222222" });
});
