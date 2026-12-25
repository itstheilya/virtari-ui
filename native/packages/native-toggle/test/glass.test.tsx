import { StyleSheet } from "react-native";
import { render, screen } from "@virtari-packages/native-test";
import { Surface, createTheme } from "@virtari-packages/native-core";
import { glass } from "../../native-primitives/test/glassMode";
import { Toggle } from "../src";

test("in a glass mode a toggle is clear glass while off, and filled with the primary color while on", async () => {
  await render(<><Toggle testID="off">Bold</Toggle><Toggle testID="on" pressed variant="outline">Italic</Toggle></>, glass);
  expect(screen.getAllByTestId("glass-control")).toHaveLength(1);
  const { color } = createTheme();
  const fill = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style).backgroundColor;
  const ink = (text: string) => StyleSheet.flatten(screen.getByText(text).props.style).color;
  expect([fill("off"), ink("Bold")]).toEqual(["transparent", color.text]);
  expect([fill("on"), ink("Italic")]).toEqual([color.primarySolid, color.onPrimary]);
});

test("inside a card of glass a pressed toggle is filled too", async () => {
  await render(<Surface><Toggle testID="on" pressed>Bold</Toggle></Surface>, glass);
  expect(StyleSheet.flatten(screen.getByTestId("on").props.style).backgroundColor).toBe(createTheme().color.primarySolid);
});

test("another mode draws no glass", async () => {
  await render(<Toggle pressed>Bold</Toggle>, { motion: "full" });
  expect(screen.queryByTestId("glass-control")).toBeNull();
});
