import { StyleSheet } from "react-native";
import { render, screen } from "@virtari-packages/native-test";
import { glass } from "../../native-primitives/test/glassMode";
import { Toggle } from "../src";

test("in liquid glass a toggle is clear glass, and being on is a 30% dye with the text color for a label", async () => {
  await render(<><Toggle testID="off">Bold</Toggle><Toggle testID="on" pressed variant="outline">Italic</Toggle></>, glass);
  const [off, on] = screen.getAllByTestId("glass-control");
  expect(off!.props.accessibilityHint).toBeUndefined();
  expect(on!.props.accessibilityHint).toMatch(/, 0\.3\)$/);
  for (const id of ["off", "on"]) {
    const style = StyleSheet.flatten(screen.getByTestId(id).props.style);
    expect([style.backgroundColor, style.borderColor]).toEqual(["transparent", "transparent"]);
  }
  expect(StyleSheet.flatten(screen.getByText("Bold").props.style).color).toBe(StyleSheet.flatten(screen.getByText("Italic").props.style).color);
});

test("another mode draws no glass", async () => {
  await render(<Toggle pressed>Bold</Toggle>, { motion: "full" });
  expect(screen.queryByTestId("glass-control")).toBeNull();
});
