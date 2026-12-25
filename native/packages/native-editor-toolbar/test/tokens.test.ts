import { createTheme } from "@virtari-packages/native-core";
import { readableInk } from "../src/EditorToolbar.tokens";

test("the check on a swatch is black on light colors and white on dark ones", () => {
  const theme = createTheme();
  expect(readableInk(theme, "#ffee00")).toBe(theme.color.black);
  expect(readableInk(theme, "#FFF")).toBe(theme.color.black);
  expect(readableInk(theme, "#1a237e")).toBe(theme.color.white);
  expect(readableInk(theme, "rgba(0, 0, 80, 1)")).toBe(theme.color.white);
  expect(readableInk(theme, "#00000080")).toBe(theme.color.white);
  expect(readableInk(theme, "tomato")).toBeNull();
});
