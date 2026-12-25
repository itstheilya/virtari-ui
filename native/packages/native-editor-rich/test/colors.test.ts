import { createTheme } from "@virtari-packages/native-core";
import { colorsForStorage, colorsForTheme, highlightSwatches, normalizeColor, swatchOf, textSwatches } from "../src/colors";

const light = createTheme({ scheme: "light" }), dark = createTheme({ scheme: "dark" });
const stored = (key: string) => textSwatches(light).find((swatch) => swatch.key === key)!.stored;

describe("role colors in a document", () => {
  it("stores the light value whatever theme the color was picked in", () => {
    const picked = `<p><span style="color: ${dark.color.dangerText.toUpperCase()}; background-color: ${dark.color.warningBg};">x</span></p>`;
    const saved = colorsForStorage(picked, dark);
    expect(saved).toContain(`color: ${stored("danger")}`);
    expect(saved).toContain(`background-color: ${normalizeColor(light.color.warningBg)}`);
    expect(colorsForStorage(saved, light)).toBe(saved);
  });

  it("shows a stored color with the current theme's value", () => {
    const saved = `<span style="color: ${stored("danger")}; font-size: 20px;">x</span>`;
    expect(colorsForTheme(saved, dark)).toBe(`<span style="color: ${dark.color.dangerText}; font-size: 20px;">x</span>`);
    expect(colorsForTheme(colorsForTheme(saved, dark), light)).toContain(light.color.dangerText);
  });

  it("follows a brand override and comes back to the same stored value", () => {
    const brand = createTheme({ scheme: "dark", colors: { dangerText: "#ff00aa" } });
    const shown = colorsForTheme(`<span style="color: ${stored("danger")}">x</span>`, brand);
    expect(shown).toContain("#ff00aa");
    expect(colorsForStorage(shown, brand)).toContain(stored("danger"));
  });

  it("reads rgb() and short hex as the same color", () => {
    expect(normalizeColor("rgb(158, 21, 30)")).toBe(normalizeColor("#9E151E"));
    expect(normalizeColor("#ABC")).toBe("#aabbcc");
    expect(normalizeColor("#aabbccff")).toBe("#aabbcc");
    expect(normalizeColor("rgba(0, 0, 0, 0.5)")).toBe("#00000080");
    expect(normalizeColor("var(--x)")).toBeNull();
  });

  it("leaves colors that are not a role, and text that only looks like a style", () => {
    const html = "<p><span style=\"color: #123456; background-color: #654321;\">x</span> color: #9e151e</p>";
    expect(colorsForTheme(html, dark)).toBe(html);
    expect(colorsForStorage(html, dark)).toBe(html);
  });

  it("does not take a text color for a highlight", () => {
    const html = `<span style="background-color: ${stored("danger")}">x</span>`;
    expect(colorsForTheme(html, dark)).toBe(html);
  });

  it("every role stays readable on the canvas of its scheme", () => {
    const luminance = (hex: string) => {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
      return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
    };
    const contrast = (a: string, b: string) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi! + 0.05) / (lo! + 0.05); };
    for (const theme of [light, dark, createTheme({ scheme: "dark-oled" })]) {
      for (const swatch of textSwatches(theme)) expect(contrast(normalizeColor(swatch.value)!, normalizeColor(theme.surface.canvas)!)).toBeGreaterThanOrEqual(4.5);
      for (const swatch of highlightSwatches(theme)) expect(contrast(normalizeColor(theme.color.text)!, normalizeColor(swatch.value)!)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("finds the swatch of a color the engine reports", () => {
    expect(swatchOf(textSwatches(dark), dark.color.infoText.toUpperCase())?.key).toBe("info");
    expect(swatchOf(textSwatches(dark), "")).toBeUndefined();
  });
});
