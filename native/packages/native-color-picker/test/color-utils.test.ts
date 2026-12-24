import {
  hsvaToRgba, oklchaToRgba, parseColorPickerValue, parseColorString, rgbaToHexString, rgbaToHsva, rgbaToOklchString, serializeColorPickerValue,
} from "../src";
import { hsvaCss } from "../src/ColorPicker.tokens";

test.each([
  ["#3665E4", "#3665E4"], ["3665e4", "#3665E4"], ["#abc8", "#AABBCC88"], ["rgb(54 101 228 / 50%)", "#3665E480"], ["rgba(54, 101, 228, 1)", "#3665E4"],
  ["hsl(120 100% 25%)", "#008000"], ["oklch(1 0 0)", "#FFFFFF"], ["oklch(62.8% 0.2577 29.23)", "#FF0000"], ["transparent", "#00000000"],
])("reads %s", (css, hex) => { expect(rgbaToHexString(parseColorString(css)!)).toBe(hex); });

test.each(["", "#12", "zzz", "rgb(1 2)", "tomato", "oklch(red)"])("refuses %p", (css) => { expect(parseColorString(css)).toBeNull(); });

test("a color survives oklch and hsv, and impossible chroma is lowered rather than clipped", () => {
  const color = { r: 124, g: 58, b: 237, a: 1 };
  expect(hsvaToRgba(rgbaToHsva(color))).toEqual(color);
  expect(parseColorString(rgbaToOklchString(color))).toEqual({ r: expect.closeTo(124, -0.4), g: expect.closeTo(58, -0.4), b: expect.closeTo(237, -0.4), a: 1 });
  const vivid = oklchaToRgba({ l: 70, c: 0.4, h: 150, a: 1 });
  expect(vivid.g).toBeGreaterThan(vivid.r);
  expect(vivid.g).toBeLessThan(255);
});

test("the UI thread paints the same color the value has", () => {
  for (const h of [0, 37, 90, 145, 210, 281, 359]) {
    const { r, g, b } = hsvaToRgba({ h, s: 62, v: 81, a: 1 });
    expect(hsvaCss({ h, s: 62, v: 81, a: 1 })).toBe(`rgba(${r}, ${g}, ${b}, 1)`);
  }
});

test("gradients survive a round trip and fill in missing positions", () => {
  const css = "linear-gradient(120deg, #FF0000 0%, #00FF0080 30%, #0000FF 100%)";
  expect(serializeColorPickerValue(parseColorPickerValue(css)!)).toBe(css);
  expect(serializeColorPickerValue(parseColorPickerValue("radial-gradient(circle at 20% 30%, red-ish)") ?? { type: "solid", color: { r: 0, g: 0, b: 0, a: 1 } })).toBe("#000000");
  expect(serializeColorPickerValue(parseColorPickerValue("linear-gradient(to right, #f00, #0f0, rgb(0, 0, 255) 80%, #fff)")!)).toBe("linear-gradient(90deg, #FF0000 0%, #00FF00 40%, #0000FF 80%, #FFFFFF 100%)");
});
