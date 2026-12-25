import { View } from "react-native";
import { Surface, ThemeScope, createTheme, useTheme } from "@virtari-packages/native-core";
import { render, screen } from "@virtari-packages/native-test";
import { BlurMaterial, glass } from "../src";

const Probe = () => <View testID="probe" accessibilityLabel={useTheme().surfaceStyle} />;
const blurs = () => JSON.stringify(screen.toJSON()).match(/"type":"[^"]*ExpoBlur[^"]*"/g)?.length ?? 0;

test("the mode names itself and brings its material", () => {
  expect(glass.name).toBe("glass");
  expect(glass.material).toBe(BlurMaterial);
  expect(createTheme({ surfaceStyle: glass }).surface.surface.kind).toBe("glass");
});

test("Surface draws the mode's material once, and never inside glass", async () => {
  await render(<Surface testID="outer"><Probe /><Surface testID="inner" /></Surface>, { surfaceStyle: glass });
  expect(screen.getByTestId("probe").props.accessibilityLabel).toBe("glass");
  expect(blurs()).toBe(1);
  expect(screen.getByTestId("outer")).toHaveStyle({ backgroundColor: "transparent" });
  expect(screen.getByTestId("inner")).toHaveStyle({ backgroundColor: createTheme({ scheme: "light", surfaceStyle: glass }).surface.surface.solid });
});

test("without a mode the app is tonal and nothing is blurred, and a scope can turn glass on", async () => {
  await render(<><Surface testID="plain" /><ThemeScope surfaceStyle={glass}><Surface testID="scoped" /></ThemeScope></>);
  expect(blurs()).toBe(1);
  expect(screen.getByTestId("plain")).toHaveStyle({ backgroundColor: createTheme({ scheme: "light" }).surface.surface.fill });
  expect(screen.getByTestId("scoped")).toHaveStyle({ backgroundColor: "transparent" });
});

test("reduced transparency turns the table solid with a border", () => {
  const theme = createTheme({ surfaceStyle: glass, reduceTransparency: true });
  expect(theme.surface.surface).toMatchObject({ kind: "solid", border: theme.palette.neutral[6] });
});
