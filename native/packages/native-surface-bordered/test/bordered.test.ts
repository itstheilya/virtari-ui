import { createTheme } from "@virtari-packages/native-tokens";
import { bordered } from "../src";

test.each(["light", "dark", "dark-oled"] as const)("bordered separates by line in %s", (scheme) => {
  const theme = createTheme({ scheme, surfaceStyle: bordered });
  expect(theme.surfaceStyle).toBe("bordered");
  expect(theme.surface.surface).toMatchObject({ kind: "solid", fill: theme.surface.canvas, border: theme.palette.neutral[6], shadow: null });
  expect(theme.surface.field.cue).toBe("border");
  expect(theme.surface.overlay.shadow).not.toBeNull();
});
