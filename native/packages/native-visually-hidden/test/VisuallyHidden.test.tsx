import { StyleSheet, View } from "react-native";
import { render, screen } from "@virtari-packages/native-test";
import { VisuallyHidden } from "../src";

test("stays readable: it has a size, full opacity and is not hidden from readers", async () => {
  await render(<VisuallyHidden>3 unread messages</VisuallyHidden>);
  const text = screen.getByText("3 unread messages", { includeHiddenElements: false });
  const style = StyleSheet.flatten(text.props.style);
  expect(style).toMatchObject({ position: "absolute", width: 1, height: 1, overflow: "hidden" });
  expect(style.opacity).toBeUndefined();
});

test("asChild hides the child itself", async () => {
  await render(<VisuallyHidden asChild><View testID="child" accessible accessibilityLabel="Loaded" /></VisuallyHidden>);
  expect(StyleSheet.flatten(screen.getByTestId("child").props.style).width).toBe(1);
  expect(screen.getByLabelText("Loaded")).toBeTruthy();
});
